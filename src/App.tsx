import { useEffect, useRef, useState } from 'react'
import './App.css'

const gallery = [
  { caption: 'The day we said yes', style: 'big', colors: ['#7C263D', '#C9A5A0'] },
  { caption: 'Candid laughter', style: '', colors: ['#B99A62', '#F8F1E6'] },
  { caption: 'Together, always', style: 'tall', colors: ['#641D32', '#D6BE91'] },
  { caption: 'Marigolds and mornings', style: '', colors: ['#E0A91F', '#F8F1E6'] },
  { caption: 'Little details', style: 'wide', colors: ['#392B28', '#B99A62'] },
  { caption: 'Blessings', style: '', colors: ['#C9A5A0', '#641D32'] },
]

const venue = {
  name: 'Surya Prabha Function Hall',
  address: 'Gavarajagayyapalem, Kotta Narava, Andhra Pradesh 530012, India',
  mapsUrl: 'https://maps.app.goo.gl/MdEXDJnkX87CRuP2A',
}

const countdownTarget = new Date('2026-12-14T04:00:00+05:30').getTime()
const pad = (value: number) => String(value).padStart(2, '0')

function placeholderImage(start: string, end: string, label: string) {
  const safeLabel = label.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${start}"/><stop offset="1" stop-color="${end}"/></linearGradient></defs><rect width="600" height="800" fill="url(#g)"/><g fill="none" stroke="#F8F1E6" stroke-opacity=".65" stroke-width="2"><circle cx="300" cy="340" r="115"/><circle cx="300" cy="340" r="74"/><path d="M300 455v210m0-115c-50-10-80-40-90-80m90 80c50-10 80-40 90-80"/></g><text x="300" y="730" text-anchor="middle" font-family="Georgia,serif" font-style="italic" font-size="30" fill="#F8F1E6">${safeLabel}</text></svg>`
  return `data:image/svg+xml,${encodeURIComponent(svg)}`
}

function Botanical({ className = '' }: { className?: string }) {
  return <svg className={className} aria-hidden="true"><use href="#sprig" /></svg>
}

function Lotus({ className = '' }: { className?: string }) {
  return <svg className={className} aria-hidden="true"><use href="#lotus" /></svg>
}

function App() {
  const [opened, setOpened] = useState(false)
  const [letterGone, setLetterGone] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [activeSection, setActiveSection] = useState('')
  const [revealed, setRevealed] = useState(false)
  const [panelPosition, setPanelPosition] = useState(0)
  const [draggingPanel, setDraggingPanel] = useState(false)
  const [remaining, setRemaining] = useState(0)
  const [countdownReady, setCountdownReady] = useState(false)
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)
  const [musicPlaying, setMusicPlaying] = useState(false)
  const [muted, setMuted] = useState(false)
  const [volume, setVolume] = useState(0.35)
  const [musicError, setMusicError] = useState(false)
  const audioRef = useRef<HTMLAudioElement>(null)
  const dragRef = useRef({ active: false, startY: 0, moved: 0 })
  const touchStartRef = useRef(0)

  useEffect(() => {
    document.body.classList.toggle('locked', !opened)
    return () => document.body.classList.remove('locked')
  }, [opened])

  useEffect(() => {
    const update = () => {
      setRemaining(countdownTarget - Date.now())
      setCountdownReady(true)
    }
    update()
    const timer = window.setInterval(update, 1000)
    return () => window.clearInterval(timer)
  }, [])

  useEffect(() => {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in')
          revealObserver.unobserve(entry.target)
        }
      })
    }, { threshold: 0.18 })
    document.querySelectorAll('.rv, .seq').forEach((element, index) => {
      if (element instanceof HTMLElement) element.style.transitionDelay = `${(index % 4) * 0.08}s`
      revealObserver.observe(element)
    })

    const sectionObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) setActiveSection(entry.target.id)
      })
    }, { threshold: 0.4 })
    document.querySelectorAll('#hero, #families, #date, #events, #gallery, #venue').forEach((section) => sectionObserver.observe(section))
    return () => {
      revealObserver.disconnect()
      sectionObserver.disconnect()
    }
  }, [])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false)
        setLightboxIndex(null)
      }
      if (lightboxIndex !== null && event.key === 'ArrowRight') {
        setLightboxIndex((index) => index === null ? null : (index + 1) % gallery.length)
      }
      if (lightboxIndex !== null && event.key === 'ArrowLeft') {
        setLightboxIndex((index) => index === null ? null : (index - 1 + gallery.length) % gallery.length)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [lightboxIndex])

  const openInvitation = () => {
    if (opened) return
    setOpened(true)
    window.setTimeout(() => setLetterGone(true), 2100)
    const audio = audioRef.current
    if (audio) {
      audio.volume = volume
      void audio.play().then(() => setMusicPlaying(true)).catch(() => setMusicError(true))
    }
  }

  const toggleMusic = () => {
    const audio = audioRef.current
    if (!audio) return
    if (audio.paused) {
      void audio.play().then(() => {
        setMusicPlaying(true)
        setMusicError(false)
      }).catch(() => setMusicError(true))
    } else {
      audio.pause()
      setMusicPlaying(false)
    }
  }

  const finishReveal = () => {
    setRevealed(true)
    setPanelPosition(100)
  }

  const updateCountdown = () => {
    const seconds = Math.max(0, Math.floor(remaining / 1000))
    return {
      days: Math.floor(seconds / 86400),
      hours: Math.floor((seconds % 86400) / 3600),
      minutes: Math.floor((seconds % 3600) / 60),
      seconds: seconds % 60,
    }
  }

  const downloadCalendar = () => {
    const escapeText = (text: string) => text.replace(/[,;]/g, (character) => `\\${character}`)
    const location = escapeText(`${venue.name}, ${venue.address}`)
    const event = (uid: string, title: string, start: string, end: string, description: string, allDay = false) => [
      'BEGIN:VEVENT',
      `UID:${uid}@venkatesh-sowmya-wedding`,
      'DTSTAMP:20260101T000000Z',
      allDay ? `DTSTART;VALUE=DATE:${start}` : `DTSTART;TZID=Asia/Kolkata:${start}`,
      allDay ? `DTEND;VALUE=DATE:${end}` : `DTEND;TZID=Asia/Kolkata:${end}`,
      `SUMMARY:${escapeText(title)}`,
      `LOCATION:${location}`,
      `DESCRIPTION:${escapeText(description)}`,
      `URL:${venue.mapsUrl}`,
      'END:VEVENT',
    ]
    const lines = [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Wedding Invitation//EN', 'CALSCALE:GREGORIAN',
      'BEGIN:VTIMEZONE', 'TZID:Asia/Kolkata', 'BEGIN:STANDARD', 'DTSTART:19700101T000000',
      'TZOFFSETFROM:+0530', 'TZOFFSETTO:+0530', 'TZNAME:IST', 'END:STANDARD', 'END:VTIMEZONE',
      ...event('haldi', 'Haldi Ceremony: Venkatesh Prasad & Sowmya', '20261212T170000', '20261212T210000', 'Haldi ceremony, Saturday 12 December 2026, 5:00 PM onwards.'),
      ...event('wedding', 'Wedding Celebration: Venkatesh Prasad & Sowmya', '20261213', '20261214', 'Wedding celebration, Sunday 13 December 2026. Muhurat is on Monday 14 December 2026 at 4:00 AM.', true),
      ...event('muhurat', 'Wedding Muhurat: Venkatesh Prasad & Sowmya', '20261214T040000', '20261214T060000', 'Muhurat, Monday 14 December 2026, 4:00 AM.'),
      'END:VCALENDAR',
    ]
    const url = URL.createObjectURL(new Blob([lines.join('\r\n')], { type: 'text/calendar' }))
    const link = document.createElement('a')
    link.href = url
    link.download = 'Venkatesh-Sowmya-Wedding.ics'
    document.body.append(link)
    link.click()
    link.remove()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  const countdown = updateCountdown()
  const closeMenu = () => setMenuOpen(false)

  return (
    <>
      <svg className="svg-defs" aria-hidden="true">
        <defs>
          <symbol id="sprig" viewBox="0 0 120 120">
            <path d="M6 114C40 82 72 48 114 6" fill="none" stroke="currentColor" strokeWidth="1.2" />
            <g fill="none" stroke="currentColor" strokeWidth="1">
              <path d="M26 94c-2-18 6-28 22-32-2 18-8 28-22 32zM52 68c-4-16 2-28 16-34 2 16-2 28-16 34zM80 40c-2-14 4-24 18-28 0 14-6 24-18 28zM22 98c18 0 28-6 34-20-18-2-28 6-34 20zM48 72c16 2 28-4 36-16-16-4-28 2-36 16zM76 44c14 2 24-4 30-14-14-2-24 4-30 14z" />
            </g>
            <circle cx="108" cy="12" r="3" fill="currentColor" />
          </symbol>
          <symbol id="lotus" viewBox="0 0 100 60">
            <g fill="none" stroke="currentColor" strokeWidth="1.1">
              <path d="M50 56C38 44 38 20 50 4c12 16 12 40 0 52zM50 56C30 52 14 38 12 18c18 4 32 16 38 38zM50 56c20-4 36-18 38-38-18 4-32 16-38 38zM50 56C26 58 8 50 2 36c20 0 38 8 48 20zM50 56c24 2 42-6 48-20-20 0-38 8-48 20z" />
            </g>
          </symbol>
        </defs>
      </svg>

      <div id="letter" className={`${opened ? 'open' : ''} ${letterGone ? 'gone' : ''}`} role="dialog" aria-label="Wedding invitation. Open it." aria-modal="true">
        <div className="paper">
          <Botanical className="corner tl" /><Botanical className="corner tr" />
          <Botanical className="corner bl" /><Botanical className="corner br" />
          <Lotus className="emboss" />
          <div className="paper-in">
            <p className="eyebrow">The Wedding Invitation</p>
            <p className="script">Together with our families</p>
            <h1 className="names">Venkatesh Prasad<span>&amp;</span>Sowmya</h1>
            <div className="div"><i>❖</i></div>
            <p className="eyebrow small">An Invitation to Celebrate Love</p>
            <button id="seal" aria-label="Break the seal and unfold the invitation" onClick={openInvitation}><span>V<b>&amp;</b>S</span></button>
            <p className="hint">Unfold Your Invitation</p>
          </div>
        </div>
        <button id="skip" className="ghost" onClick={openInvitation}>Skip</button>
      </div>

      <header className="top">
        <a className="mono" href="#hero" aria-label="Top" onClick={closeMenu}>V<i>&amp;</i>S</a>
        <button id="menuBtn" aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}><span /><span /></button>
      </header>
      <nav id="menu" className={menuOpen ? 'show' : ''} aria-label="Sections">
        {[
          ['hero', 'Invitation'], ['families', 'Couple'], ['date', 'Our Story'],
          ['events', 'Celebrations'], ['gallery', 'Gallery'], ['venue', 'Venue'],
        ].map(([id, title]) => (
          <a key={id} href={`#${id}`} className={activeSection === id ? 'on' : ''} onClick={closeMenu}>{title}</a>
        ))}
      </nav>

      <main>
        <section id="hero" className="ivory hero">
          <Botanical className="botan tl" /><Botanical className="botan br" />
          <p className="eyebrow rv">The Beginning of Forever</p>
          <figure className="portrait rv">
            <img src={placeholderImage('#7C263D', '#D6BE91', 'Venkatesh & Sowmya')} alt="Venkatesh Prasad and Sowmya" />
            <i className="pc tl" /><i className="pc tr" /><i className="pc bl" /><i className="pc br" />
          </figure>
          <h2 className="names rv">Venkatesh Prasad<span>&amp;</span>Sowmya</h2>
          <p className="script rv">Two souls, one journey, a lifetime of togetherness.</p>
          <p className="datetag rv">13 December 2026</p>
        </section>

        <section id="families" className="paper-bg">
          <div className="wrap center">
            <p className="eyebrow rv">Two Families</p><div className="div rv"><i>❖</i></div>
            <h2 className="display rv">One Beautiful Beginning</h2>
            <div className="fam">
              <article className="rv"><p className="of">Son of</p><h3>Venkatesh Prasad</h3><p className="par">RamaRao <em>&amp;</em> Jaya Lalitha</p></article>
              <Lotus className="mid rv" />
              <article className="rv"><p className="of">Daughter of</p><h3>Sowmya</h3><p className="par">Sriramachandra Murthy <em>&amp;</em> Satyabhanu</p></article>
            </div>
          </div>
        </section>

        <section id="date" className="wine">
          <div className="wrap center">
            <h2 className="display rv">A Date To Remember</h2>
            <p className="sub rv">Some dates become memories before they even arrive.</p>
            <div id="reveal" className={`rcard rv ${revealed ? 'done in' : ''}`}>
              <div className="gdate"><small>Sunday</small><b>13</b><span>December</span><em>2026</em></div>
              <div
                id="panel"
                className="panel"
                role="button"
                tabIndex={revealed ? -1 : 0}
                aria-label="Pull down to unveil the date, or press Enter"
                aria-hidden={revealed}
                style={{ transform: `translateY(${panelPosition}%)`, transition: draggingPanel ? 'none' : undefined }}
                onPointerDown={(event) => {
                  if (revealed) return
                  setDraggingPanel(true)
                  dragRef.current = { active: true, startY: event.clientY - panelPosition * event.currentTarget.parentElement!.clientHeight / 100, moved: 0 }
                  event.currentTarget.setPointerCapture(event.pointerId)
                }}
                onPointerMove={(event) => {
                  if (!dragRef.current.active || revealed) return
                  const height = event.currentTarget.parentElement!.clientHeight
                  const delta = event.clientY - dragRef.current.startY - panelPosition * height / 100
                  dragRef.current.moved = Math.max(dragRef.current.moved, Math.abs(delta))
                  setPanelPosition(Math.max(0, Math.min(102, (event.clientY - dragRef.current.startY) / height * 100)))
                }}
                onPointerUp={() => {
                  if (!dragRef.current.active) return
                  dragRef.current.active = false
                  setDraggingPanel(false)
                  if (panelPosition > 45 || dragRef.current.moved < 6) finishReveal()
                  else setPanelPosition(0)
                }}
                onPointerCancel={() => {
                  dragRef.current.active = false
                  setDraggingPanel(false)
                  if (panelPosition > 45) finishReveal()
                  else setPanelPosition(0)
                }}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault()
                    finishReveal()
                  }
                }}
              >
                <Lotus className="emboss" />
                <p>Pull to Unveil</p>
                <div className="ribbon"><i /></div>
              </div>
            </div>
            <p className="save rv">Save the Date</p><p className="sub rv">Venkatesh Prasad &amp; Sowmya</p>
          </div>
        </section>

        <section id="countdown" className="wine deep">
          <Botanical className="botan tl gold" /><Botanical className="botan br gold" />
          <div className="wrap center">
            <h2 className="display rv">The Moment Approaches</h2><p className="sub rv">A new chapter awaits...</p>
            {remaining > 0 ? (
              <div className="cd rv" aria-live="off">
                {Object.entries(countdown).map(([label, value]) => <div key={label}><b>{pad(value)}</b><span>{label}</span></div>)}
              </div>
            ) : countdownReady ? <p className="script big">Today, our forever begins.</p> : null}
          </div>
        </section>

        <section id="events" className="paper-bg">
          <div className="wrap center"><h2 className="display rv">The Celebrations</h2><p className="sub rv">Every beautiful beginning deserves beautiful celebrations.</p></div>
          <article className="spread haldi rv">
            <div className="vdate"><small>Saturday</small><b>12</b><span>December 2026</span></div>
            <div className="body"><Lotus className="flower" /><h3>Haldi Ceremony</h3><p className="time">5:00 PM onwards</p><p>An evening filled with colours, laughter, blessings and beautiful memories.</p></div>
          </article>
          <article className="spread wed rv">
            <div className="vdate"><small>Sunday</small><b>13</b><span>December 2026</span></div>
            <div className="body"><Lotus className="flower" /><h3>Wedding Celebration</h3>
              <p>With the blessings of our families, we invite you to witness the beginning of our forever.</p>
              <div className="muh"><small>Muhurat</small><b>Monday, 14 December 2026</b><b>4:00 AM</b></div>
              <p className="vn">{venue.name}</p>
            </div>
          </article>
        </section>

        <section id="venue" className="ivory">
          <div className="wrap split">
            <div className="mapart rv" aria-hidden="true">
              <svg viewBox="0 0 300 300"><g fill="none" stroke="currentColor" strokeWidth="1"><path d="M0 220C80 190 120 240 200 200S280 120 300 140M40 0C60 90 30 150 90 300M180 0c-20 80 30 120 10 300M0 90c90 20 150-20 300 30" /><circle cx="150" cy="150" r="64" strokeDasharray="2 5" /></g><path d="M150 112c-16 0-28 12-28 28 0 22 28 50 28 50s28-28 28-50c0-16-12-28-28-28z" fill="#641D32" /><circle cx="150" cy="140" r="9" fill="#F8F1E6" /></svg>
            </div>
            <div className="vtxt"><h2 className="display rv">Where Our Stories Come Together</h2><div className="div rv"><i>❖</i></div>
              <h3 className="rv">{venue.name}</h3><p className="rv">Gavarajagayyapalem, Kotta Narava,<br />Andhra Pradesh 530012, India.</p>
              <p className="rv soft">We cannot wait to welcome you with open arms and warm hearts.</p>
              <a className="btn rv" href={venue.mapsUrl} target="_blank" rel="noopener noreferrer">View Directions</a>
            </div>
          </div>
        </section>

        <section id="gallery" className="paper-bg">
          <div className="wrap center"><h2 className="display rv">Our Moments</h2><p className="sub rv">Little memories, endless love.</p></div>
          <div id="grid" className="grid">
            {gallery.map((item, index) => (
              <figure key={item.caption} className={item.style} tabIndex={0} role="button" aria-label={`View photo: ${item.caption}`}
                onClick={() => setLightboxIndex(index)}
                onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') setLightboxIndex(index) }}>
                <img loading="lazy" src={placeholderImage(item.colors[0], item.colors[1], item.caption)} alt={item.caption} />
                <figcaption>{item.caption}</figcaption>
              </figure>
            ))}
          </div>
        </section>

        <section id="final" className="ivory fin">
          <Botanical className="botan tl" /><Botanical className="botan br" />
          <div className="wrap center seq">
            <p className="eyebrow">Your Presence Is Our Greatest Gift</p><div className="div"><i>❖</i></div>
            <p className="lead">We would be delighted to have you join us and bless our new journey together.</p>
            <h2 className="names">Venkatesh Prasad<span>&amp;</span>Sowmya</h2>
            <p className="script">With love, the Groom&apos;s and Bride&apos;s families</p>
            <button id="ics" className="btn" onClick={downloadCalendar}>Add to Calendar</button>
            <p className="soft">With love, laughter and a lifetime of togetherness.</p>
          </div>
        </section>
      </main>

      {lightboxIndex !== null && (
        <div id="lb" role="dialog" aria-label="Photo viewer" aria-modal="true"
          onClick={(event) => { if (event.target === event.currentTarget) setLightboxIndex(null) }}
          onTouchStart={(event) => { touchStartRef.current = event.touches[0].clientX }}
          onTouchEnd={(event) => {
            const distance = event.changedTouches[0].clientX - touchStartRef.current
            if (Math.abs(distance) > 50) setLightboxIndex((index) => index === null ? null : (index + (distance < 0 ? 1 : -1) + gallery.length) % gallery.length)
          }}>
          <button className="x" aria-label="Close" onClick={() => setLightboxIndex(null)}>×</button>
          <button className="pv" aria-label="Previous" onClick={() => setLightboxIndex((lightboxIndex - 1 + gallery.length) % gallery.length)}>‹</button>
          <figure>
            <img src={placeholderImage(gallery[lightboxIndex].colors[0], gallery[lightboxIndex].colors[1], gallery[lightboxIndex].caption)} alt={gallery[lightboxIndex].caption} />
            <figcaption>{gallery[lightboxIndex].caption}</figcaption>
          </figure>
          <button className="nx" aria-label="Next" onClick={() => setLightboxIndex((lightboxIndex + 1) % gallery.length)}>›</button>
        </div>
      )}

      <div id="music" className={opened && !musicError ? `show ${musicPlaying ? 'on' : ''}` : ''}>
        <button id="play" aria-label={musicPlaying ? 'Pause music' : 'Play music'} onClick={toggleMusic}>
          <svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="18" fill="none" stroke="currentColor" strokeDasharray="1 3" /><path d={musicPlaying ? 'M15 12h4v16h-4zm7 0h4v16h-4z' : 'M16 12l12 8-12 8z'} fill="currentColor" /></svg>
        </button>
        <input id="vol" type="range" min="0" max="1" step=".05" value={volume} aria-label="Volume"
          onChange={(event) => {
            const nextVolume = Number(event.target.value)
            setVolume(nextVolume)
            if (audioRef.current) audioRef.current.volume = nextVolume
          }} />
        <button id="mute" aria-label={muted ? 'Unmute' : 'Mute'} onClick={() => {
          setMuted(!muted)
          if (audioRef.current) audioRef.current.muted = !muted
        }}>{muted ? '✕' : '♪'}</button>
        <span className="wave"><i /><i /><i /><i /></span>
      </div>
      <audio ref={audioRef} loop preload="none" src="/audio/wedding-music.wav" onError={() => setMusicError(true)} onPlay={() => setMusicPlaying(true)} onPause={() => setMusicPlaying(false)} />
    </>
  )
}

export default App
