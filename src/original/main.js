const menu = document.querySelector("#menu-icon")
const navbar = ducument.querySelector(".navb")

menu.onclick = () => {
  menu.classList.toggle("bx-x")
  navbar.classList.toggle("active")
}
window.onscroll = () => {
  menu.classList.remove("bx-x")
  navbar.classList.remove("active")
}
