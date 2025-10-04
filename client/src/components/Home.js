const Home = () => {
  return (
    <section className="home" id="home">
      <div className="home-text">
        <span>Welcome To</span>
        <h1>Starbucks Coffee</h1>
        <h2>
          Free Coffee is a <br />
          tap away
        </h2>
        <a href="#about" className="btn">
          Join Now
        </a>
      </div>
      <div className="home-img">
        <img src="/images/home.png" alt="Starbucks Drinks" />
      </div>
    </section>
  )
}

export default Home
