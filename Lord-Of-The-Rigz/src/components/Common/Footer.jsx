import React from 'react';
import { Mail, Phone, MapPin, Github, Twitter, Linkedin } from 'lucide-react';
import './Footer.css';

export default function Footer() {
    const currentYear = new Date().getFullYear();

    return (
        <footer className="footer">
            <div className="footer-grid">
                {/* Company Info */}
                <div className="footer-section">
                    <h3 className="footer-title">LORD OF THE RIGZ</h3>
                    <p className="footer-tagline">Elite Gaming Hardware & Components</p>
                    <div className="footer-contact">
                        <div className="contact-item">
                            <Mail size={16} />
                            <span>support@lordoftherigz.com</span>
                        </div>
                        <div className="contact-item">
                            <Phone size={16} />
                            <span>+27 (0) 123 456 789</span>
                        </div>
                        <div className="contact-item">
                            <MapPin size={16} />
                            <span>Johannesburg, South Africa</span>
                        </div>
                    </div>
                </div>

                {/* Quick Links */}
                <div className="footer-section">
                    <h4 className="footer-subtitle">Quick Links</h4>
                    <ul className="footer-links">
                        <li><a href="/products">Products</a></li>
                        <li><a href="/deals">Special Deals</a></li>
                        <li><a href="/support">Support</a></li>
                        <li><a href="/about">About Us</a></li>
                    </ul>
                </div>

                {/* Customer Service */}
                <div className="footer-section">
                    <h4 className="footer-subtitle">Customer Service</h4>
                    <ul className="footer-links">
                        <li><a href="/shipping">Shipping Info</a></li>
                        <li><a href="/returns">Returns Policy</a></li>
                        <li><a href="/warranty">Warranty</a></li>
                        <li><a href="/faq">FAQ</a></li>
                    </ul>
                </div>

                {/* Social Media */}
                <div className="footer-section">
                    <h4 className="footer-subtitle">Connect With Us</h4>
                    <div className="social-links">
                        <a href="#" className="social-icon" aria-label="GitHub">
                            <Github size={20} />
                        </a>
                        <a href="#" className="social-icon" aria-label="Twitter">
                            <Twitter size={20} />
                        </a>
                        <a href="#" className="social-icon" aria-label="LinkedIn">
                            <Linkedin size={20} />
                        </a>
                    </div>
                </div>
            </div>

            {/* Bottom Bar */}
            <div className="footer-bottom">
                <div className="footer-divider" />
                <p className="footer-copyright">
                    © {currentYear} Lord of the Rigz. All rights reserved.
                </p>
                <div className="footer-legal">
                    <a href="/privacy">Privacy Policy</a>
                    <span className="divider">|</span>
                    <a href="/terms">Terms of Service</a>
                </div>
            </div>

            {/* Animated background effect */}
            <div className="footer-glow"></div>
        </footer>
    );
}
