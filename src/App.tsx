
import { useState } from 'react'
import {
  Atom,
  Activity,
  Waves,
  Zap,
  Thermometer,
  Orbit,
  FlaskConical,
  Search,
  Bell,
  Settings,
  LayoutDashboard,
  BookOpen,
  Microscope,
  ChevronRight,
  Play,
  Plus,
  Menu,
  X,
  Clock3,
  ArrowUpRight,
} from 'lucide-react'

import ProjectileSimulation from './components/ProjectileSimulation'
import InclinedPlaneSimulation from './components/InclinedPlaneSimulation'
import './App.css'

const simulations = [
  {
    title: 'Classical Mechanics',
    description: 'Explore motion, forces, momentum and energy.',
    icon: Atom,
    color: 'cyan',
    experiments: '12 experiments',
  },
  {
    title: 'Waves & Oscillations',
    description: 'Study wave propagation and harmonic motion.',
    icon: Waves,
    color: 'purple',
    experiments: '08 experiments',
  },
  {
    title: 'Electromagnetism',
    description: 'Investigate electric and magnetic fields.',
    icon: Zap,
    color: 'yellow',
    experiments: '10 experiments',
  },
  {
    title: 'Thermodynamics',
    description: 'Understand heat, energy and entropy.',
    icon: Thermometer,
    color: 'orange',
    experiments: '06 experiments',
  },
  {
    title: 'Optics & Photonics',
    description: 'Experiment with light, lenses and reflection.',
    icon: Orbit,
    color: 'blue',
    experiments: '09 experiments',
  },
  {
    title: 'Modern Physics',
    description: 'Explore quantum and relativistic concepts.',
    icon: FlaskConical,
    color: 'green',
    experiments: '07 experiments',
  },
]

const navigation = [
  { label: 'Overview', icon: LayoutDashboard },
  { label: 'Simulations', icon: Atom },
  { label: 'Experiments', icon: FlaskConical },
  { label: 'Research Library', icon: BookOpen },
]

function App() {
  const [activePage, setActivePage] = useState('Overview')
  const [search, setSearch] = useState('')
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const filteredSimulations = simulations.filter((simulation) =>
    simulation.title.toLowerCase().includes(search.toLowerCase()),
  )

  const openPage = (page: string) => {
    setActivePage(page)
    setSidebarOpen(false)
  }

  return (
    <main className="lab-shell">
      {sidebarOpen && (
        <button
          className="mobile-overlay"
          aria-label="Close navigation"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={`sidebar ${sidebarOpen ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <div className="brand-icon">
            <Atom size={25} />
          </div>

          <div>
            <h1>
              PHYSIX<span>LAB</span>
            </h1>
            <p>SCIENTIFIC ENVIRONMENT</p>
          </div>

          <button
            className="mobile-close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        <div className="sidebar-label">WORKSPACE</div>

        <nav className="nav-list">
          {navigation.map((item) => {
            const Icon = item.icon

            return (
              <button
                key={item.label}
                className={`nav-item ${
                  activePage === item.label ? 'active' : ''
                }`}
                onClick={() => openPage(item.label)}
              >
                <Icon size={18} />
                <span>{item.label}</span>

                {activePage === item.label && (
                  <span className="active-dot" />
                )}
              </button>
            )
          })}
        </nav>

        <div className="sidebar-label tools-label">TOOLS</div>

        <button
          className="nav-item"
          onClick={() => openPage('Data Analysis')}
        >
          <Activity size={18} />
          <span>Data Analysis</span>
        </button>

        <button
          className="nav-item"
          onClick={() => openPage('Virtual Laboratory')}
        >
          <Microscope size={18} />
          <span>Virtual Laboratory</span>
        </button>

        <div className="sidebar-bottom">
          <div className="system-card">
            <div className="system-heading">
              <span className="status-indicator" />
              SYSTEM STATUS
            </div>

            <p>All systems operational</p>

            <div className="system-line">
              <span />
            </div>

            <small>Simulation environment ready</small>
          </div>

          <button
            className="nav-item settings-item"
            onClick={() => openPage('Settings')}
          >
            <Settings size={18} />
            <span>Settings</span>
          </button>

          <div className="profile">
            <div className="avatar">PL</div>
            <div>
              <strong>Research Workspace</strong>
              <small>Standard environment</small>
            </div>
          </div>
        </div>
      </aside>

      <section className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="menu-button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation"
            >
              <Menu size={21} />
            </button>

            <div className="breadcrumb">
              Workspace <ChevronRight size={14} />
              <span>{activePage}</span>
            </div>
          </div>

          <div className="topbar-actions">
            <label className="search-box">
              <Search size={17} />

              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search simulations..."
              />

              <kbd>⌘ K</kbd>
            </label>

            <button
              className="icon-button"
              aria-label="Notifications"
            >
              <Bell size={19} />
              <span className="notification-dot" />
            </button>

            <div className="top-avatar">R</div>
          </div>
        </header>

        {activePage === 'Projectile Motion' ? (
          <div className="dashboard-content">
            <ProjectileSimulation />
          </div>
        ) : activePage === 'Inclined Plane Motion' ? (
          <div className="dashboard-content">
            <InclinedPlaneSimulation />
          </div>
        ) : (
          <div className="dashboard-content">
            <section className="welcome-section">
              <div>
                <div className="eyebrow">
                  <span />
                  RESEARCH & SIMULATION PLATFORM
                </div>

                <h2>
                  Explore the laws
                  <br />
                  <span>of the universe.</span>
                </h2>

                <p>
                  A scientific environment to model physical systems,
                  run experiments, and discover deeper insights.
                </p>

                <div className="welcome-actions">
                  <button
                    className="primary-button"
                    onClick={() => openPage('Simulations')}
                  >
                    <Play size={16} fill="currentColor" />
                    Explore simulations
                  </button>

                  <button
                    className="secondary-button"
                    onClick={() => openPage('Research Library')}
                  >
                    <BookOpen size={16} />
                    Research library
                  </button>
                </div>
              </div>

              <div className="hero-visual">
                <div className="orbit orbit-one" />
                <div className="orbit orbit-two" />
                <div className="orbit orbit-three" />

                <div className="atom-core">
                  <Atom size={68} strokeWidth={1.1} />
                </div>

                <div className="floating-tag tag-top">
                  PHYSICS ENGINE <span>● ACTIVE</span>
                </div>

                <div className="floating-tag tag-bottom">
                  MODEL STATUS <span>READY</span>
                </div>
              </div>
            </section>

            <section className="stats-grid">
              <div className="stat-card">
                <div className="stat-icon cyan-bg">
                  <Atom size={19} />
                </div>

                <div>
                  <small>SIMULATION DOMAINS</small>
                  <strong>06</strong>
                  <span>Core physics areas</span>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-icon purple-bg">
                  <FlaskConical size={19} />
                </div>

                <div>
                  <small>EXPERIMENT LIBRARY</small>
                  <strong>52</strong>
                  <span>Available experiments</span>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-icon green-bg">
                  <Activity size={19} />
                </div>

                <div>
                  <small>ENGINE STATUS</small>
                  <strong className="online-text">ONLINE</strong>
                  <span>Ready for computation</span>
                </div>
              </div>
            </section>

            <section className="section-block">
              <div className="section-heading">
                <div>
                  <div className="eyebrow">DISCOVER</div>
                  <h3>Simulation domains</h3>
                  <p>
                    Choose a field to begin exploring physical phenomena.
                  </p>
                </div>

                <button
                  className="text-button"
                  onClick={() => openPage('Simulations')}
                >
                  View all <ArrowUpRight size={16} />
                </button>
              </div>

              <div className="simulation-grid">
                {filteredSimulations.map((simulation) => {
                  const Icon = simulation.icon

                  return (
                    <button
                      className="simulation-card"
                      key={simulation.title}
                      onClick={() => openPage(simulation.title)}
                    >
                      <div
                        className={`simulation-icon ${simulation.color}`}
                      >
                        <Icon size={23} />
                      </div>

                      <div className="simulation-arrow">
                        <ArrowUpRight size={17} />
                      </div>

                      <h4>{simulation.title}</h4>
                      <p>{simulation.description}</p>

                      <div className="card-footer">
                        <span>
                          <Clock3 size={13} />
                          {simulation.experiments}
                        </span>

                        <span className="open-label">
                          EXPLORE <ChevronRight size={13} />
                        </span>
                      </div>
                    </button>
                  )
                })}
              </div>

              {filteredSimulations.length === 0 && (
                <p className="empty-state">
                  No simulation domains match your search.
                </p>
              )}
            </section>

            <section className="bottom-grid">
              <div className="featured-card">
                <div className="featured-copy">
                  <div className="eyebrow">
                    FEATURED EXPERIMENTS
                  </div>

                  <h3>Projectile Motion</h3>

                  <p>
                    Investigate the trajectory of a projectile under
                    uniform gravitational acceleration.
                  </p>

                  <button
                    className="primary-button"
                    onClick={() => openPage('Projectile Motion')}
                  >
                    <Play size={15} fill="currentColor" />
                    Launch experiment
                  </button>

                  <h3 className="incline-featured-title">
                    Inclined Plane Motion
                  </h3>

                  <p>
                    Investigate forces, friction and acceleration
                    on an inclined surface.
                  </p>

                  <button
                    className="secondary-button"
                    onClick={() => openPage('Inclined Plane Motion')}
                  >
                    <Play size={15} />
                    Launch experiment
                  </button>
                </div>

                <div className="projectile-visual">
                  <div className="trajectory-path" />
                  <div className="projectile-ball" />
                  <span className="trajectory-label">
                    TRAJECTORY
                  </span>
                  <span className="axis-label">X</span>
                  <span className="axis-label y-axis">Y</span>
                </div>
              </div>

              <div className="activity-card">
                <div className="activity-heading">
                  <div>
                    <div className="eyebrow">YOUR WORKSPACE</div>
                    <h3>Quick access</h3>
                  </div>
                  <Plus size={18} />
                </div>

                <button onClick={() => openPage('New Experiment')}>
                  <div className="quick-icon">
                    <FlaskConical size={17} />
                  </div>

                  <div>
                    <strong>New experiment</strong>
                    <small>Start a fresh simulation</small>
                  </div>

                  <ChevronRight size={17} />
                </button>

                <button onClick={() => openPage('Research Library')}>
                  <div className="quick-icon purple-bg">
                    <BookOpen size={17} />
                  </div>

                  <div>
                    <strong>Browse research</strong>
                    <small>Explore scientific resources</small>
                  </div>

                  <ChevronRight size={17} />
                </button>

                <button onClick={() => openPage('Data Analysis')}>
                  <div className="quick-icon green-bg">
                    <Activity size={17} />
                  </div>

                  <div>
                    <strong>Data analysis</strong>
                    <small>Analyze experimental results</small>
                  </div>

                  <ChevronRight size={17} />
                </button>
              </div>
            </section>

            <footer className="dashboard-footer">
              <span>PHYSIX LAB © 2026</span>
              <span>BUILT FOR SCIENTIFIC DISCOVERY</span>
              <span>ENVIRONMENT v0.1.0</span>
            </footer>
          </div>
        )}
      </section>
    </main>
  )
}

export default App
