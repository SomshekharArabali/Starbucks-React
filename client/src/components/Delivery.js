const Delivery = () => {
  return (
    <section className="delivery" id="delivery">
      <div className="heading">
        <span>Get Now</span>
        <h1>Order With Uber Eats</h1>
      </div>
      <div className="container">
        <div className="delivery-img">
          <img src="/images/delivery.png" alt="Delivery" />
        </div>
        <div className="delivery-text">
          <h2>Today deserves delivery</h2>
          <p>
            Experience the convenience of having your favorite Starbucks beverages and food delivered right to your
            doorstep. Whether you're working from home, relaxing on the weekend, or need a quick pick-me-up, we've got
            you covered.
          </p>
          <p>
            Our partnership with Uber Eats ensures that your order arrives fresh and fast. From handcrafted beverages to
            delicious pastries, enjoy the full Starbucks experience without leaving your home.
          </p>
          <a href="#" className="btn">
            Order Now
          </a>
        </div>
      </div>
    </section>
  )
}

export default Delivery
