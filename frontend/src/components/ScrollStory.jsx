import { useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'

export default function ScrollStory({ steps, children }) {
  const [active, setActive] = useState(0)
  const [guideVersion, setGuideVersion] = useState(0)
  const reducedMotion = useReducedMotion()

  return (
    <div className="scroll-story is-wide">
      <div className="story-steps">
        {steps.map((step, index) => (
          <motion.article key={step.title}
            className={`story-step ${active === index ? 'is-current' : ''}`}
            onViewportEnter={() => setActive(index)}
            viewport={{ margin: '-35% 0px -45% 0px' }}>
            <motion.div className="step-copy"
              initial={reducedMotion ? false : { opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: reducedMotion ? 0 : 0.45 }}>
              <span className="step-count">Finding {String(index + 1).padStart(2, '0')} / {String(steps.length).padStart(2, '0')}</span>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </motion.div>
          </motion.article>
        ))}
      </div>
      <div className="story-stage">
        <div className="story-stage-nav" aria-label="Story steps">
          <span>Scroll to change the view ↓</span>
          <div>
            {steps.map((step, index) => (
              <button key={step.title} type="button"
                aria-label={`Show step ${index + 1}: ${step.title}`}
                aria-pressed={active === index}
                onClick={event => {
                  setGuideVersion(value => value + 1)
                  setActive(index)
                  event.currentTarget.closest('.scroll-story').querySelectorAll('.story-step')[index]
                    .scrollIntoView({ block: 'center', behavior: reducedMotion ? 'instant' : 'smooth' })
                }}>
                {index + 1}
              </button>
            ))}
          </div>
        </div>
        <div className="story-view-label">
          <span>STEP {active + 1} / {steps.length}</span>
          <strong>{steps[active].title}</strong>
        </div>
        <motion.div className="story-chart-stage" key={`${active}-${guideVersion}`}
          initial={reducedMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reducedMotion ? 0 : 0.4 }}>
          {children(steps[active])}
        </motion.div>
      </div>
    </div>
  )
}
