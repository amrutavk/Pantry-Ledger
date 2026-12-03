
import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { motion } from 'motion/react'
import './App.css'
import { foodItemService, type BackendFoodItem } from './services/foodItemService'

type FoodItem = {
  id: number
  name: string
  category: string
  quantity: number
  unit: string
  expiry: string
  emoji: string
}

const today = new Date().toLocaleDateString('en-CA')

const categories = ['All items', 'Vegetables', 'Fruits', 'Dairy', 'Bakery']

function convertBackendFood(item: BackendFoodItem): FoodItem {
  const emojiByCategory: Record<string, string> = {
    Vegetables: '🥦',
    Fruits: '🍎',
    Dairy: '🥛',
    Bakery: '🍞',
  }

  return {
    id: item.id,
    name: item.name,
    category: item.category,
    quantity: item.quantity,
    unit: item.unit,
    expiry: item.expiryDate,
    emoji: emojiByCategory[item.category] ?? '🍎',
  }
}

function getStatus(expiry: string): 'Safe' | 'Expiring Soon' | 'Expired' {
  const days = Math.floor(
    (new Date(`${expiry}T00:00:00`).getTime() -
      new Date(`${today}T00:00:00`).getTime()) / 86400000,
  )

  if (days < 0) return 'Expired'
  if (days <= 2) return 'Expiring Soon'
  return 'Safe'
}

const tips = [
  { emoji: '🥕', title: 'Store smart', text: 'Keep carrots crisp in the fridge.' },
  { emoji: '🍌', title: 'Love leftovers', text: 'Turn ripe fruit into a smoothie.' },
  { emoji: '🥬', title: 'First in, first out', text: 'Use older groceries first.' },
  { emoji: '🍞', title: 'Freeze the extra', text: 'Save bread for another day.' },
  { emoji: '🍓', title: 'Plan your meals', text: 'Buy only what you need.' },
  { emoji: '🥑', title: 'Keep it fresh', text: 'Store produce carefully.' },
]

function App() {
  const [foods, setFoods] = useState<FoodItem[]>([])
  const [activeCategory, setActiveCategory] = useState('All items')
  const [search, setSearch] = useState('')
  const [showAddForm, setShowAddForm] = useState(false)
  const [itemName, setItemName] = useState('')
  const [itemCategory, setItemCategory] = useState('Vegetables')
  const [itemQuantity, setItemQuantity] = useState('1')
  const [itemUnit, setItemUnit] = useState('pcs')
  const [itemExpiry, setItemExpiry] = useState(today)
  const [notice, setNotice] = useState('')

  // Load food items from the Spring Boot backend
  useEffect(() => {
    foodItemService.getAll()
      .then((items) => {
        const activeItems = items
          .filter((item) => item.status === 'ACTIVE')
          .map(convertBackendFood)

        setFoods(activeItems)
      })
      .catch((error) => {
        console.error('Error loading food items:', error)
        setNotice('Could not load food items. Please check the backend.')
      })
  }, [])

  const visibleFoods = useMemo(() => foods.filter(food => {
    const matchesCategory =
      activeCategory === 'All items' || food.category === activeCategory

    return matchesCategory &&
      food.name.toLowerCase().includes(search.toLowerCase())
  }), [foods, activeCategory, search])

  const safeCount = foods.filter(
    food => getStatus(food.expiry) === 'Safe'
  ).length

  const expiringCount = foods.filter(
    food => getStatus(food.expiry) === 'Expiring Soon'
  ).length

  const expiredCount = foods.filter(
    food => getStatus(food.expiry) === 'Expired'
  ).length

  // Save a new food item to MySQL
  async function addFood(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!itemName.trim()) return

    const emojiByCategory: Record<string, string> = {
      Vegetables: '🥦',
      Fruits: '🍎',
      Dairy: '🥛',
      Bakery: '🍞',
    }

    try {
      const savedItem = await foodItemService.add({
        name: itemName.trim(),
        category: itemCategory,
        quantity: Math.max(1, Number(itemQuantity) || 1),
        unit: itemUnit,
        wastedQuantity: 0,
        donatedQuantity: 0,
        purchaseDate: today,
        expiryDate: itemExpiry,
        status: 'ACTIVE',
      })

      const newFood: FoodItem = {
        id: savedItem.id,
        name: savedItem.name,
        category: savedItem.category,
        quantity: savedItem.quantity,
        unit: savedItem.unit,
        expiry: savedItem.expiryDate,
        emoji: emojiByCategory[savedItem.category] ?? '🍎',
      }

      setFoods(current => [newFood, ...current])
      setItemName('')
      setItemQuantity('1')
      setItemUnit('pcs')
      setItemExpiry(today)
      setShowAddForm(false)
      setNotice(`${newFood.name} added to your pantry!`)
    } catch (error) {
      console.error('Error adding food item:', error)
      setNotice('Could not save the food item. Please try again.')
    }
  }

  // Update the item's status in MySQL
  async function markUsed(id: number) {
    const food = foods.find(item => item.id === id)

    if (!food) return

    try {
      await foodItemService.updateStatus(id, 'USED')

      setFoods(current =>
        current.filter(item => item.id !== id)
      )

      setNotice(`${food.name} marked as used.`)
    } catch (error) {
      console.error('Error updating food item:', error)
      setNotice('Could not update the food item. Please try again.')
    }
  }

  return (
    <div className="app-layout" id="home">

      <aside className="sidebar">
        <a className="brand" href="#home">
          <span className="brand-leaf">❧</span>
          <span>
            <strong>pantry<span>ledger</span></strong>
            <small>LESS WASTE. MORE TASTE.</small>
          </span>
        </a>

        <p className="side-label">WORKSPACE</p>

        <nav className="side-nav">
          <a className="side-link active" href="#dashboard">
            <span>⌂</span> Overview
          </a>
          <a className="side-link" href="#inventory">
            <span>☷</span> My pantry
          </a>
          <a className="side-link" href="#inventory">
            <span>◷</span> Expiry tracker <b>{expiredCount}</b>
          </a>
          <a className="side-link" href="#impact">
            <span>✳</span> My impact
          </a>
        </nav>

        <p className="side-label">CATEGORIES</p>

        <nav className="side-nav category-nav">
          <button className="side-link" onClick={() => {
            setActiveCategory('Vegetables')
            document.querySelector('#inventory')?.scrollIntoView({ behavior: 'smooth' })
          }}>
            <span>🥕</span> Vegetables
          </button>

          <button className="side-link" onClick={() => {
            setActiveCategory('Fruits')
            document.querySelector('#inventory')?.scrollIntoView({ behavior: 'smooth' })
          }}>
            <span>🍎</span> Fruits
          </button>

          <button className="side-link" onClick={() => {
            setActiveCategory('Dairy')
            document.querySelector('#inventory')?.scrollIntoView({ behavior: 'smooth' })
          }}>
            <span>🥛</span> Dairy
          </button>

          <button className="side-link" onClick={() => {
            setActiveCategory('Bakery')
            document.querySelector('#inventory')?.scrollIntoView({ behavior: 'smooth' })
          }}>
            <span>🍞</span> Bakery
          </button>
        </nav>

        <a className="impact-card" href="#impact">
          <span className="impact-leaf">🌿</span>
          <strong>Small changes.<br />Big impact.</strong>
          <p>Every item saved is a step towards a greener planet.</p>
          <span className="impact-link">See your impact ↗</span>
        </a>

        <a className="sidebar-profile" href="#home">
          <span className="avatar">A</span>
          <span><strong>My Pantry</strong><small>Home account</small></span>
          <span className="profile-arrow">⌄</span>
        </a>
      </aside>

      <main className="main-content">

        <header className="topbar">
          <div className="breadcrumbs">
            Workspace <span>/</span> <strong>Overview</strong>
          </div>

          <div className="topbar-right">
            <span className="balance-pill"><i /> Your pantry, in balance</span>
            <a href="#inventory" aria-label="Search pantry">⌕</a>
            <a href="#inventory" aria-label="Expiry reminders">♧</a>
            <span className="avatar top-avatar">A</span>
          </div>
        </header>

        <section className="hero" aria-labelledby="hero-title">
          <div className="hero-copy">
            <p className="eyebrow">
              LESS WASTE · HEALTHIER CHOICES · A GREENER PLANET
            </p>

            <motion.h1
              id="hero-title"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65 }}
            >
              Fresh food.<br />
              <em>Fuller lives.</em><br />
              Less waste.
            </motion.h1>

            <p className="hero-description">
              Your pantry, smarter. Track what you have, use it at the right time,
              and make every ingredient count.
            </p>

            <a className="primary-button hero-button" href="#dashboard">
              Enter my pantry <span>→</span>
            </a>

            <div className="hero-benefits">
              <span>🥑 🍅 🥬</span>
              <p>Small habits. <strong>Meaningful change.</strong></p>
            </div>
          </div>

          <motion.div
            className="hero-art"
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8 }}
          >
            <span className="floating-produce apple">🍎</span>
            <span className="floating-produce broccoli">🥦</span>
            <span className="floating-produce orange">🍊</span>
            <span className="floating-produce blueberry">🫐</span>
            <span className="floating-produce leaf-one">🌿</span>
            <span className="floating-produce leaf-two">🍃</span>

            <div className="basket-scene">
              <div className="basket-handle" />
              <div className="basket-food">🥬 🍅 🥑 🥕 🫑</div>
              <div className="basket-body" />
              <div className="basket-rim" />
            </div>

            <span className="hand-note">Fresh produce,<br />less waste. ↙</span>
            <span className="natural-stamp">100%<small>GOODNESS</small></span>
          </motion.div>

          <div className="hero-footer">
            <span><i>♧</i> Save food <small>Less waste</small></span>
            <span><i>♡</i> Eat fresh <small>Better health</small></span>
            <span><i>◎</i> Greener planet <small>Brighter future</small></span>
            <a href="#dashboard">SCROLL TO YOUR PANTRY ↓</a>
          </div>
        </section>

        <section className="dashboard-section" id="dashboard">

          <div className="dashboard-heading">
            <div>
              <p className="eyebrow">YOUR LITTLE CORNER OF FRESHNESS</p>
              <h2>A fresher home<br />starts <em>right here.</em></h2>
              <p className="muted">
                Good things are in your pantry. Let's make sure they never go to waste.
              </p>
            </div>

            <button className="primary-button" onClick={() => setShowAddForm(true)}>
              ＋ Add food item <span>↗</span>
            </button>
          </div>

          <div className="stats-grid">

            <motion.article className="stat-card inventory-stat" whileHover={{ y: -5 }}>
              <div className="stat-top">
                <span className="stat-icon">☷</span>
                <span className="eyebrow">YOUR INVENTORY</span>
              </div>
              <strong>{String(foods.length).padStart(2, '0')} <small>items</small></strong>
              <p>Food items in your pantry</p>
              <a href="#inventory">In your kitchen <span>→</span></a>
            </motion.article>

            <motion.article className="stat-card expiring-stat" whileHover={{ y: -5 }}>
              <div className="stat-top">
                <span className="stat-icon">◷</span>
                <span className="eyebrow">USE THESE FIRST</span>
              </div>
              <strong>{String(expiringCount).padStart(2, '0')} <small>items</small></strong>
              <p>Expiring soon</p>
              <a href="#inventory">Check your items <span>→</span></a>
            </motion.article>

            <motion.article className="stat-card fresh-stat" whileHover={{ y: -5 }}>
              <div className="stat-top">
                <span className="stat-icon">✓</span>
                <span className="eyebrow">LOOKING FRESH</span>
              </div>
              <strong>{String(safeCount).padStart(2, '0')} <small>items</small></strong>
              <p>Fresh and safe to enjoy</p>
              <a href="#inventory">All good for now <span>→</span></a>
            </motion.article>

            <motion.article className="stat-card journey-stat" whileHover={{ y: -5 }}>
              <div className="stat-top">
                <span className="stat-icon">♧</span>
                <span className="eyebrow">YOUR GREEN JOURNEY</span>
              </div>
              <strong className="journey-title">In progress</strong>
              <p>Every saved item counts</p>
              <a href="#impact">One item at a time <span>→</span></a>
            </motion.article>

          </div>

          <div className="reminder-banner">
            <span className="reminder-icon">🌿</span>
            <div>
              <strong>A little reminder from your pantry</strong>
              <p>
                Use what you have before buying more. Your future self and the planet will thank you.
              </p>
            </div>
            <a href="#inspiration">LESS WASTE, MORE WONDER ↗</a>
          </div>

          <div className="dashboard-columns">

            <section className="inventory-panel" id="inventory">
              <div className="panel-heading">
                <div>
                  <p className="eyebrow">KNOW WHAT YOU HAVE</p>
                  <h3>Your pantry <em>at a glance.</em></h3>
                </div>
                <span className="tracked-count">{foods.length} ITEMS TRACKED</span>
              </div>

              <div className="inventory-tools">
                <div className="filter-tabs">
                  {categories.map(category => (
                    <button
                      key={category}
                      className={activeCategory === category ? 'filter-tab selected' : 'filter-tab'}
                      onClick={() => setActiveCategory(category)}
                    >
                      {category}
                    </button>
                  ))}
                </div>

                <label className="search-field">
                  <span>⌕</span>
                  <input
                    value={search}
                    onChange={event => setSearch(event.target.value)}
                    placeholder="Find something..."
                    aria-label="Search food items"
                  />
                </label>
              </div>

              <div className="food-table">
                <div className="table-header">
                  <span>FOOD ITEM</span>
                  <span>CATEGORY</span>
                  <span>QUANTITY</span>
                  <span>BEST BEFORE</span>
                  <span>STATUS</span>
                  <span />
                </div>

                {visibleFoods.map(food => (
                  <motion.article
                    className="food-row"
                    key={food.id}
                    initial={{ opacity: 0, y: 7 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    <div className="food-name">
                      <span className="food-emoji">{food.emoji}</span>
                      <span>
                        <strong>{food.name}</strong>
                        <small>In your pantry</small>
                      </span>
                    </div>

                    <span className={`category-chip ${food.category.toLowerCase()}`}>
                      {food.category}
                    </span>

                    <span className="quantity">{food.quantity} {food.unit}</span>

                    <span className="expiry-date">
                      {new Date(`${food.expiry}T12:00:00`).toLocaleDateString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                      })}
                    </span>

                    <span className={`status-chip ${getStatus(food.expiry).toLowerCase().replace(' ', '-')}`}>
                      <i />{getStatus(food.expiry)}
                    </span>

                    <button
                      className="used-button"
                      title="Mark as used"
                      aria-label={`Mark ${food.name} as used`}
                      onClick={() => markUsed(food.id)}
                    >
                      ✓
                    </button>
                  </motion.article>
                ))}

                {visibleFoods.length === 0 && (
                  <p className="empty-state">
                    No food items found. Try another search or add an item 🌱
                  </p>
                )}
              </div>

              <div className="panel-footer">
                <span>✳ Select ✓ when you have used an item.</span>
                <button onClick={() => {
                  setActiveCategory('All items')
                  setSearch('')
                }}>
                  Reset filters ↗
                </button>
              </div>
            </section>

            <aside className="insights-column">

              <section className="tips-widget" id="inspiration">
                <p className="eyebrow">A LITTLE INSPIRATION</p>
                <h3>Food saving tips</h3>
                <p className="muted">Little habits can make a big difference.</p>

                {tips.slice(0, 3).map(tip => (
                  <article className="mini-tip" key={tip.title}>
                    <span>{tip.emoji}</span>
                    <div>
                      <strong>{tip.title}</strong>
                      <p>{tip.text}</p>
                    </div>
                  </article>
                ))}

                <a href="#fresh-ideas" className="widget-link">View all tips →</a>
              </section>

              <section className="saved-widget" id="impact">
                <p className="eyebrow">YOUR GREEN JOURNEY</p>
                <h3>Food saved this week</h3>

                <div className="saved-content">
                  <div className="progress-ring">
                    <span>68%<small>GOAL</small></span>
                  </div>
                  <div>
                    <strong>{(foods.length * 1.8).toFixed(1)} kg</strong>
                    <p>Estimated food tracked</p>
                  </div>
                </div>

                <div className="progress-track">
                  <span style={{ width: '68%' }} />
                </div>

                <p className="muted tiny-note">A little progress, every day 🌱</p>
              </section>

            </aside>
          </div>
        </section>

        <section className="philosophy-section" id="philosophy">
          <div className="philosophy-copy">
            <p className="eyebrow">A MORE THOUGHTFUL WAY TO EAT</p>
            <h2>Small changes.<br /><em>Meaningful change.</em></h2>
            <p>
              Every ingredient deserves a chance to be enjoyed. Know what you have,
              use it in time, and make every meal count.
            </p>
            <a className="outline-button" href="#inventory">Explore your pantry →</a>
          </div>

          <div className="values-grid">
            <article><span>♧</span><strong>Save food</strong><p>Less waste</p></article>
            <article><span>♡</span><strong>Eat fresh</strong><p>Better health</p></article>
            <article><span>◎</span><strong>Greener planet</strong><p>Brighter future</p></article>
          </div>

          <div className="wonder-stamp">
            LESS WASTE<br />
            <strong>MORE<br />WONDER</strong> ✳
          </div>
        </section>

        <section className="fresh-ideas-section" id="fresh-ideas">
          <div className="fresh-heading">
            <div>
              <p className="eyebrow">✳ A LITTLE INSPIRATION</p>
              <h2>Good food deserves<br /><em>a second chance.</em></h2>
              <p className="muted">Little habits can make a big difference.</p>
            </div>

            <div className="slider-arrows">
              <button
                aria-label="Scroll tips left"
                onClick={() => document.querySelector('.tips-track')?.scrollBy({
                  left: -280,
                  behavior: 'smooth',
                })}
              >
                ←
              </button>
              <button
                aria-label="Scroll tips right"
                onClick={() => document.querySelector('.tips-track')?.scrollBy({
                  left: 280,
                  behavior: 'smooth',
                })}
              >
                →
              </button>
            </div>
          </div>

          <div className="tips-track">
            {tips.map(tip => (
              <article className="idea-card" key={tip.title}>
                <span className="idea-emoji">{tip.emoji}</span>
                <h3>{tip.title}</h3>
                <p>{tip.text}</p>
                <span className="idea-arrow">↗</span>
              </article>
            ))}
          </div>
        </section>

        <footer className="footer">
          <a className="brand footer-brand" href="#home">
            <span className="brand-leaf">❧</span>
            <span>
              <strong>pantry<span>ledger</span></strong>
              <small>LESS WASTE. MORE TASTE.</small>
            </span>
          </a>

          <span>Made for fresher kitchens and a greener tomorrow. 🌿</span>
          <a href="#home">BACK TO TOP ↑</a>
        </footer>

      </main>

      {notice && (
        <motion.div className="toast" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <span>✓</span>
          {notice}
          <button onClick={() => setNotice('')} aria-label="Dismiss notification">×</button>
        </motion.div>
      )}

      {showAddForm && (
        <div className="modal-backdrop" onClick={() => setShowAddForm(false)}>
          <motion.section
            className="add-modal"
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            onClick={event => event.stopPropagation()}
          >
            <button
              className="modal-close"
              onClick={() => setShowAddForm(false)}
              aria-label="Close"
            >
              ×
            </button>

            <p className="eyebrow">A PLACE FOR SOMETHING FRESH</p>
            <h2>Add to your <em>pantry.</em></h2>
            <p className="muted">Keep track of your food, one item at a time.</p>

            <form onSubmit={addFood}>
              <label>
                Food name
                <input
                  required
                  value={itemName}
                  onChange={event => setItemName(event.target.value)}
                  placeholder="e.g. Fresh mangoes"
                />
              </label>

              <div className="form-row">
                <label>
                  Category
                  <select
                    value={itemCategory}
                    onChange={event => setItemCategory(event.target.value)}
                  >
                    {categories.slice(1).map(category => (
                      <option key={category}>{category}</option>
                    ))}
                  </select>
                </label>

                <label>
                  Quantity
                  <input
                    type="number"
                    min="1"
                    required
                    value={itemQuantity}
                    onChange={event => setItemQuantity(event.target.value)}
                  />
                </label>
              </div>

              <label>
                Unit
                <select
                  value={itemUnit}
                  onChange={event => setItemUnit(event.target.value)}
                >
                  {['pcs', 'kg', 'g', 'litres', 'ml', 'bunch', 'loaf', 'boxes'].map(unit => (
                    <option key={unit}>{unit}</option>
                  ))}
                </select>
              </label>

              <label>
                Expiry date
                <input
                  type="date"
                  required
                  value={itemExpiry}
                  onChange={event => setItemExpiry(event.target.value)}
                />
              </label>

              <button className="primary-button modal-submit" type="submit">
                Add to my pantry ↗
              </button>
            </form>
          </motion.section>
        </div>
      )}
    </div>
  )
}

export default App
