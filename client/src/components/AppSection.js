const AppSection = () => {
  return (
    <section className="app" id="app">
      <div className="heading">
        <span>Our App</span>
        <h1>Download App</h1>
      </div>
      <div className="container">
        <div className="app-img">
          <img src="/images/app.png" alt="Starbucks App" />
        </div>
        <div className="app-text">
          <h2>Fall into an easier routine</h2>
          <p>
            Download the Starbucks app and make every day a little easier. Order ahead, skip the line, and earn rewards
            with every purchase. Customize your favorite drinks, discover new menu items, and find nearby stores.
          </p>
          <p>
            Join Starbucks Rewards and start earning Stars with every purchase. Redeem your Stars for free drinks, food,
            and more. Plus, get exclusive member offers and early access to new products.
          </p>
          <a href="#" className="btn">
            Get App
          </a>
        </div>
      </div>
    </section>
  )
}

export default AppSection
