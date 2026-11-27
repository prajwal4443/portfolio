import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { registerFilterAnimator } from './ui.js'

gsap.registerPlugin(ScrollTrigger)

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Pills drift a little toward the cursor, and pop when clicked.
function setupPillMagnet() {
  for (const pill of document.querySelectorAll('.pill')) {
    const moveX = gsap.quickTo(pill, 'x', { duration: 0.4, ease: 'power3' })
    const moveY = gsap.quickTo(pill, 'y', { duration: 0.4, ease: 'power3' })
    pill.addEventListener('pointermove', (event) => {
      if (event.pointerType !== 'mouse') return
      const box = pill.getBoundingClientRect()
      moveX((event.clientX - (box.left + box.width / 2)) * 0.25)
      moveY((event.clientY - (box.top + box.height / 2)) * 0.25)
    })
    pill.addEventListener('pointerleave', () => {
      moveX(0)
      moveY(0)
    })
    pill.addEventListener('click', () => {
      gsap.fromTo(pill, { scale: 0.86 }, { scale: 1, duration: 0.7, ease: 'elastic.out(1, 0.4)', overwrite: 'auto' })
    })
  }
}

// Cards tilt toward the cursor; a glare follows it (the glare itself is CSS, driven by --mx / --my).
function setupCardTilt() {
  for (const card of document.querySelectorAll('.card')) {
    card.addEventListener('pointermove', (event) => {
      if (event.pointerType !== 'mouse') return
      const box = card.getBoundingClientRect()
      const fractionX = (event.clientX - box.left) / box.width
      const fractionY = (event.clientY - box.top) / box.height
      card.style.setProperty('--mx', `${fractionX * 100}%`)
      card.style.setProperty('--my', `${fractionY * 100}%`)
      gsap.to(card, {
        rotationY: (fractionX - 0.5) * 10,
        rotationX: (0.5 - fractionY) * 10,
        transformPerspective: 900,
        duration: 0.3,
        ease: 'power2.out',
        overwrite: 'auto',
      })
    })
    card.addEventListener('pointerleave', () => {
      gsap.to(card, { rotationX: 0, rotationY: 0, duration: 0.7, ease: 'power3.out', overwrite: 'auto' })
    })
  }
}

// Cards rise into view in a staggered wave as each row scrolls on screen.
function setupCardReveal() {
  gsap.set('.card', { opacity: 0, y: 48, scale: 0.95 })
  ScrollTrigger.batch('.card', {
    start: 'top 92%',
    once: true,
    onEnter: (cards) => gsap.to(cards, { opacity: 1, y: 0, scale: 1, duration: 0.8, stagger: 0.1, ease: 'power3.out', overwrite: true }),
  })
}

// Pills pop in one after another: the hero row after the intro, the filter rows when they scroll into view.
function setupPillEntrance() {
  gsap.from('#hero-pills .pill', { opacity: 0, y: 20, scale: 0.7, stagger: 0.07, duration: 0.7, ease: 'back.out(2)', delay: 1.1 })
  gsap.from('#experience-pills .pill', {
    opacity: 0, y: 16, scale: 0.7, stagger: 0.03, duration: 0.5, ease: 'back.out(2)',
    scrollTrigger: { trigger: '#experience-pills', start: 'top 88%', once: true },
  })
}

// Filtering: visible cards fade out, the filter is applied, then the matching cards rise back in.
// Deliberately no layout animation: cards only change opacity and transform, so none can be left out of place.
function setupFilterAnimation() {
  let activeSequence = null

  registerFilterAnimator({
    run: (applyChange) => {
      if (activeSequence) activeSequence.kill()
      const cardsBefore = gsap.utils.toArray('.card:not(.is-hidden)')
      activeSequence = gsap.timeline()
      activeSequence
        .to(cardsBefore, { opacity: 0, y: -12, scale: 0.96, duration: 0.2, stagger: 0.02, ease: 'power2.in', overwrite: true })
        .add(() => {
          applyChange()
          gsap.set('.card', { clearProps: 'rotationX,rotationY' })
          gsap.fromTo(
            '.card:not(.is-hidden)',
            { opacity: 0, y: 32, scale: 0.95 },
            { opacity: 1, y: 0, scale: 1, duration: 0.5, stagger: 0.07, ease: 'power3.out', overwrite: true },
          )
        })
    },
  })
}

export function setupAnimations() {
  if (prefersReducedMotion) return
  setupPillMagnet()
  setupCardTilt()
  setupCardReveal()
  setupPillEntrance()
  setupFilterAnimation()
}
