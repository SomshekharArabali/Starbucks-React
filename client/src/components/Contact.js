const Contact = () => {
  return (
    <section className="contact" id="contact">
      <div className="social">
        <a href="#">
          <i className="bx bxl-facebook"></i>
        </a>
        <a href="#">
          <i className="bx bxl-twitter"></i>
        </a>
        <a href="#">
          <i className="bx bxl-instagram"></i>
        </a>
        <a href="#">
          <i className="bx bxl-youtube"></i>
        </a>
      </div>
      <div className="links">
        <a href="#">Privacy Policy</a>
        <a href="#">Terms and Conditions</a>
        <a href="#">Our Company</a>
      </div>
      <p style={{ fontWeight: "bold", color: "var(--main-color)" }}>© 2024 Starbucks Full Stack Application</p>
    </section>
  )
}

export default Contact
