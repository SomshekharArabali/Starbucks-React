const About = () => {
  return (
    <section className="about" id="about">
      <div className="container">
        <div className="about-img">
          <img src="/images/about.png" alt="About Starbucks" />
        </div>
        <div className="about-text">
          <h2>50 years of serving communities</h2>
          <p>
            Since 1971, Starbucks has been committed to ethically sourcing and roasting high-quality arabica coffee.
            Today, with more than 30,000 stores around the world, we continue to be passionate about connecting with our
            customers and communities.
          </p>
          <p>
            We believe in the power of human connection and the positive impact we can make together. From supporting
            coffee farmers to environmental stewardship, we're committed to doing business responsibly and making a
            difference in the world.
          </p>
          <a href="#" className="btn">
            Learn More
          </a>
        </div>
      </div>
    </section>
  )
}

export default About
