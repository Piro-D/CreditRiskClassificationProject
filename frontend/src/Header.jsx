import React from 'react'
import logo from '../Logo.svg'
import './Header.css'

export default function Header() {
  return (
    <header className="topbar">
      <div className="container topbar-inner">
        <div className="brand"><img className="brand-logo" src={logo} alt="" />Credit Risk Classification</div>
      </div>
    </header>
  )
}
