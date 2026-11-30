// Edit this file to change the page content. Empty profile links are hidden.
const profileLinks = [
  { label: 'GitHub', href: '' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/prajwal-naik-915161ab/' },
  { label: 'Email', href: '' },
]

const skillGroups = [
  { id: 'robotics', name: 'Robotics', skills: ['ROS2', 'Sensor Integration', 'CAN / ISOBUS', 'Embedded Linux'] },
  { id: 'ai', name: 'AI & Vision', skills: ['Deep Learning', 'Machine Learning', 'Model Training', 'YOLO', 'TensorRT', 'Computer Vision', 'OpenCV (cv2)', 'Image Processing', 'Image Annotation'] },
  { id: 'code', name: 'Languages & UI', skills: ['C++', 'Python', 'Qt / QML', 'React / TypeScript'] },
  { id: 'cloud', name: 'Cloud & Data', skills: ['Azure', 'AWS', 'PostgreSQL'] },
  { id: 'debug', name: 'Debugging & Ops', skills: ['Debugging', 'Rosbag Analysis', 'CAN Bus Sniffing', 'Diagnostics & Logging', 'CI/CD', 'Bitbucket Pipelines', 'Linux & DevOps'] },
]

const groupIdBySkill = Object.fromEntries(skillGroups.flatMap((group) => group.skills.map((skill) => [skill, group.id])))

// The hero shows a short mixed list; the Experience filter shows every skill, grouped.
const heroSkills = ['ROS2', 'Deep Learning', 'Model Training', 'OpenCV (cv2)', 'Sensor Integration', 'Embedded Linux', 'Azure', 'AWS', 'PostgreSQL', 'CI/CD', 'Debugging']

// Written from my commit history, deliberately without employer or product names.
const experienceEntries = [
  {
    title: 'Image processing with OpenCV',
    summary: 'cv2 for reading, writing, resizing and colour-converting frames, and for drawing detection boxes, lines and labels onto images. Plus region-of-interest cropping, JPEG variants published at two qualities, a field-view stitching script, and a tracker that spots boxes whose IDs reappear across frames.',
    tags: ['OpenCV (cv2)', 'Image Processing', 'Computer Vision', 'Python'],
  },
  {
    title: 'Image annotation tooling',
    summary: 'A Qt / QML annotation page for reviewing detections and correcting boxes, including flipping a box between weed and crop. Edits persist to a temp file, Save is disabled when nothing is pending, images load in pages, and only updated annotations are uploaded.',
    tags: ['Image Annotation', 'Qt / QML', 'Machine Learning', 'C++'],
  },
  {
    title: 'Model training workflows',
    summary: 'Operator-triggered training from data collected on the machine: pick a base model, build a dataset from recent images, convert COCO annotations to YOLO format, train as a tracked ClearML job, then evaluate the TensorRT engine with a standalone script before it ships.',
    tags: ['Model Training', 'Machine Learning', 'YOLO', 'TensorRT', 'Python'],
  },
  {
    title: 'Deep learning detection models',
    summary: 'Shipped YOLO-family object detectors as TensorRT engines on NVIDIA Jetson Orin: dual-model inference, a standalone TensorRT evaluator, and model accuracy surfaced to operators on a model card.',
    tags: ['Deep Learning', 'Model Training', 'YOLO', 'TensorRT', 'Computer Vision'],
  },
  {
    title: 'Machine learning data-to-model pipeline',
    summary: 'The loop from field to trained model: image capture in the field, in-app annotation, COCO to YOLO conversion, dataset sync, and ClearML experiment tracking with job priorities and checkpoint-based resume.',
    tags: ['Machine Learning', 'Python', 'Computer Vision', 'AWS'],
  },
  {
    title: 'Serverless training on Azure Functions',
    summary: 'An Azure Function that starts ClearML training jobs on demand, with function-level authentication, shared code for tracking and dataset conversion, and Auth0-issued JWTs for calling the APIs. Noted that dynamic Azure IPs break database IP whitelisting, so the database should sit behind an API.',
    tags: ['Azure', 'Python', 'Machine Learning'],
  },
  {
    title: 'AWS S3 data movement',
    summary: 'Asynchronous, resumable S3 uploads and downloads, lookups by tag and time range, training subsets written to sibling prefixes so source data is never overwritten, and the AWS CLI v2 bundled into the installer.',
    tags: ['AWS', 'Python', 'Linux & DevOps'],
  },
  {
    title: 'PostgreSQL-backed services',
    summary: 'Flask microservices on PostgreSQL through SQLAlchemy and psycopg2: schema migrations, upserts for training tasks, error reports stored centrally, and Celery jobs for log upload.',
    tags: ['PostgreSQL', 'Python'],
  },
  {
    title: 'Sensor integration',
    summary: 'Flowmeters read over CAN (J1939) and turned into rate-per-area from flow and ground speed, GNSS ground speed with faked-speed detection, MIPI cameras, calibration modules, and a visual-odometry module. Hardware-free simulators keep it all testable.',
    tags: ['Sensor Integration', 'CAN / ISOBUS', 'Embedded Linux'],
  },
  {
    title: 'Industrial CAN and ISOBUS integration',
    summary: 'A task-controller client speaking ISOBUS over CAN: multi-packet transfers for hundreds of sections, J1939 decoding against DBC files, and an on-boot CAN interface bring-up.',
    tags: ['CAN / ISOBUS', 'Python', 'C++', 'ROS2'],
  },
  {
    title: 'Real-time camera pipelines',
    summary: 'V4L2 MIPI capture feeding inference, a faster non-max suppression with identical output, and per-frame latency trimmed by removing sleeps and copies.',
    tags: ['Computer Vision', 'Image Processing', 'Sensor Integration', 'C++', 'Python'],
  },
  {
    title: 'Debugging hard-to-reproduce faults',
    summary: 'Many bug fixes, a lot of them concurrency faults found on real machines: reconnect races, a startup race that stranded a connection for good, a deadlock on controller commands and a stop/resume race. Each one is reproduced, isolated to a root cause, then fixed.',
    tags: ['Debugging', 'Python', 'C++', 'ROS2'],
  },
  {
    title: 'Diagnostic tooling',
    summary: 'The tools I build when logs are not enough: a CAN bus sniffer that labels J1939 PGNs from captures, a rosbag analyzer, a machine health checker, field-capture scripts for bus runs and structured, size-capped logging.',
    tags: ['Debugging', 'Rosbag Analysis', 'CAN Bus Sniffing', 'Diagnostics & Logging', 'CAN / ISOBUS'],
  },
  {
    title: 'Robot orchestration on ROS2',
    summary: 'Launch managers, node lifecycles and services for multi-process robot software: crash cleanup, retry with backoff, dedicated callback groups, and live parameter reloads.',
    tags: ['ROS2', 'Python', 'C++', 'Linux & DevOps'],
  },
  {
    title: 'CI/CD with Bitbucket Pipelines',
    summary: 'Built the pipeline that gates every pull request: pylint and pytest, colcon build and test of ROS2 packages, and cancellation of superseded runs. A hardware step runs on a self-hosted Jetson Orin NX runner inside an NVIDIA-runtime Docker container, with Git LFS for model files and cleanup traps. Earlier CI work on CircleCI, plus Debian installers and release archives for field software.',
    tags: ['CI/CD', 'Bitbucket Pipelines', 'Linux & DevOps', 'Embedded Linux', 'Python'],
  },
  {
    title: 'Embedded Linux and field reliability',
    summary: 'Jetson-class devices that run unattended: systemd services, boot-time log and journal caps, storage monitoring that pauses work before disks fill and software-update scripts.',
    tags: ['Embedded Linux', 'Linux & DevOps', 'Diagnostics & Logging'],
  },
  {
    title: 'Operator interfaces in Qt / QML',
    summary: 'A multi-camera live-feed grid where frames flow through C++ and skip JavaScript per frame, texture reuse, localisation, and guided configuration flows for field operators.',
    tags: ['Qt / QML', 'C++'],
  },
  {
    title: 'Web control over rosbridge',
    summary: 'A TypeScript and React progressive web app that pairs with a robot over WebSocket, reads its configuration, calls its services and hands control between devices.',
    tags: ['React / TypeScript', 'ROS2'],
  },
]

const allSkillsLabel = 'All'
let activeSkill = allSkillsLabel

const heroPills = document.getElementById('hero-pills')
const experiencePills = document.getElementById('experience-pills')
const experienceCards = document.getElementById('experience-cards')
const contactLinks = document.getElementById('contact-links')

function buildPill(label, onClick) {
  const pill = document.createElement('button')
  pill.dataset.group = groupIdBySkill[label] ?? 'all'
  pill.type = 'button'
  pill.className = 'pill'
  pill.textContent = label
  pill.dataset.skill = label
  pill.addEventListener('click', onClick)
  return pill
}

function renderPillStates() {
  for (const pill of document.querySelectorAll('.pill[data-skill]')) {
    const isActive = pill.dataset.skill === activeSkill
    pill.classList.toggle('active', isActive)
    pill.setAttribute('aria-pressed', String(isActive))
  }
}

// Cards are built once and shown or hidden, so an animator can tween them between filter states.
function buildExperienceCards() {
  experienceCards.replaceChildren(
    ...experienceEntries.map((entry) => {
      const card = document.createElement('article')
      card.className = 'card'
      card.dataset.tags = JSON.stringify(entry.tags)
      const title = document.createElement('h3')
      title.textContent = entry.title
      const summary = document.createElement('p')
      summary.textContent = entry.summary
      const tagList = document.createElement('div')
      tagList.className = 'tag-list'
      entry.tags.forEach((tag, index) => {
        const tagElement = document.createElement('span')
        tagElement.textContent = tag
        tagElement.dataset.group = groupIdBySkill[tag]
        tagElement.style.setProperty('--i', index)
        tagList.append(tagElement)
      })
      card.append(title, summary, tagList)
      return card
    }),
  )
}

function applyFilterToCards() {
  for (const card of experienceCards.children) {
    const isVisible = activeSkill === allSkillsLabel || JSON.parse(card.dataset.tags).includes(activeSkill)
    card.classList.toggle('is-hidden', !isVisible)
  }
}

// animate.js registers an animator; without one the filter just switches instantly.
let filterAnimator = { run: (applyChange) => applyChange() }

export function registerFilterAnimator(animator) {
  filterAnimator = animator
}

function selectSkill(skill, shouldScroll) {
  // Clicking the active pill again clears the filter.
  filterAnimator.run(() => {
    activeSkill = skill === activeSkill ? allSkillsLabel : skill
    renderPillStates()
    applyFilterToCards()
  })
  if (shouldScroll) document.getElementById('experience').scrollIntoView({ behavior: 'smooth' })
}

export function setupPage() {
  for (const skill of heroSkills) heroPills.append(buildPill(skill, () => selectSkill(skill, true)))
  experiencePills.append(buildPill(allSkillsLabel, () => selectSkill(allSkillsLabel, false)))
  for (const group of skillGroups) {
    const groupElement = document.createElement('div')
    groupElement.className = 'pill-group'
    groupElement.dataset.group = group.id
    const groupLabel = document.createElement('span')
    groupLabel.className = 'pill-group-label'
    groupLabel.textContent = group.name
    groupElement.append(groupLabel)
    for (const skill of group.skills) groupElement.append(buildPill(skill, () => selectSkill(skill, false)))
    experiencePills.append(groupElement)
  }

  for (const link of profileLinks.filter((entry) => entry.href)) {
    const anchor = document.createElement('a')
    anchor.className = 'pill'
    anchor.href = link.href
    anchor.textContent = link.label
    anchor.target = '_blank'
    anchor.rel = 'noopener'
    contactLinks.append(anchor)
  }
  if (!contactLinks.children.length) contactLinks.remove()

  document.getElementById('year').textContent = new Date().getFullYear()
  renderPillStates()
  buildExperienceCards()
  applyFilterToCards()

  // Fade sections in as they scroll into view.
  const revealObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible')
          revealObserver.unobserve(entry.target)
        }
      }
    },
    { threshold: 0, rootMargin: '0px 0px -10% 0px' },
  )
  for (const section of document.querySelectorAll('.reveal')) revealObserver.observe(section)
}
