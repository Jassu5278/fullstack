import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Home-single-column.css';

const Home = () => {
  const { auth } = useAuth();
  const isAuthed = !!auth.token;

  useEffect(() => {
    // Add scroll animations
    const observerOptions = {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('animate-in');
        }
      });
    }, observerOptions);

    const elements = document.querySelectorAll('.animate-on-scroll');
    elements.forEach(el => observer.observe(el));

    return () => observer.disconnect();
  }, []);

  return (
    <div className="home-container">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-background">
          <div className="hero-overlay"></div>
          <div className="hero-content">
            <h1 className="hero-title animate-on-scroll">
              Welcome to <span className="highlight">Gourmet Haven</span>
            </h1>
            <p className="hero-subtitle animate-on-scroll">
              Where passion meets perfection in every dish
            </p>
            <div className="hero-buttons animate-on-scroll">
              {!isAuthed ? (
                <>
                  <Link to="/menu" className="btn btn-primary btn-lg">
                    View Menu
                  </Link>
                  <Link to="/register" className="btn btn-outline-light btn-lg">
                    Join Us
                  </Link>
                </>
              ) : (
                <Link to="/menu" className="btn btn-primary btn-lg">
                  Explore Menu
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section className="about-section">
        <div className="container">
          <div className="row align-items-center">
            <div className="col-lg-6">
              <div className="about-content animate-on-scroll">
                <h2 className="section-title">Our Story</h2>
                <p className="about-text">
                  Founded in 2020, Gourmet Haven emerged from a simple dream: to create extraordinary 
                  dining experiences that celebrate the art of fine cuisine. Our journey began with 
                  a small team of passionate chefs who believed that every meal should be a masterpiece.
                </p>
                <p className="about-text">
                  Today, we continue to push culinary boundaries while honoring traditional techniques 
                  and locally-sourced ingredients. Each dish tells a story of dedication, creativity, 
                  and the relentless pursuit of perfection.
                </p>
                <div className="about-stats">
                  <div className="stat">
                    <span className="stat-number">500+</span>
                    <span className="stat-label">Happy Customers</span>
                  </div>
                  <div className="stat">
                    <span className="stat-number">50+</span>
                    <span className="stat-label">Signature Dishes</span>
                  </div>
                  <div className="stat">
                    <span className="stat-number">15+</span>
                    <span className="stat-label">Expert Chefs</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="col-lg-6">
              <div className="about-image animate-on-scroll">
                <div className="image-container">
                  <img 
                    src="https://images.unsplash.com/photo-1555396273-367ea4eb4db5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80" 
                    alt="Restaurant interior" 
                    className="img-fluid rounded"
                  />
                  <div className="image-overlay"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Passion Section */}
      <section className="passion-section">
        <div className="container">
          <h2 className="section-title text-center animate-on-scroll">Our Passion</h2>
          <p className="section-subtitle text-center animate-on-scroll">
            What drives us to create exceptional culinary experiences
          </p>
          
          <div className="row">
            <div className="col-md-4">
              <div className="passion-card animate-on-scroll">
                <div className="passion-icon">
                  <i className="fas fa-leaf"></i>
                </div>
                <h3>Fresh Ingredients</h3>
                <p>
                  We source only the finest local and organic ingredients, ensuring every dish 
                  is crafted with the freshest seasonal produce available.
                </p>
              </div>
            </div>
            <div className="col-md-4">
              <div className="passion-card animate-on-scroll">
                <div className="passion-icon">
                  <i className="fas fa-fire"></i>
                </div>
                <h3>Culinary Innovation</h3>
                <p>
                  Our chefs blend traditional techniques with modern innovation, creating 
                  unique flavor combinations that surprise and delight.
                </p>
              </div>
            </div>
            <div className="col-md-4">
              <div className="passion-card animate-on-scroll">
                <div className="passion-icon">
                  <i className="fas fa-heart"></i>
                </div>
                <h3>Exceptional Service</h3>
                <p>
                  Every guest is treated like family. Our dedicated team ensures your 
                  dining experience exceeds expectations from start to finish.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Gallery Section */}
      <section className="gallery-section">
        <div className="container-fluid">
          <h2 className="section-title text-center animate-on-scroll">Experience Our Ambiance</h2>
          <div className="gallery-grid">
            <div className="gallery-item animate-on-scroll">
              <img 
                src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80" 
                alt="Restaurant ambiance" 
                className="img-fluid"
              />
              <div className="gallery-overlay">
                <h4>Elegant Dining</h4>
              </div>
            </div>
            <div className="gallery-item animate-on-scroll">
              <img 
                src="https://images.unsplash.com/photo-1414235077428-338989a2e8c0?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80" 
                alt="Culinary artistry" 
                className="img-fluid"
              />
              <div className="gallery-overlay">
                <h4>Art on Plate</h4>
              </div>
            </div>
            <div className="gallery-item animate-on-scroll">
              <img 
                src="https://images.unsplash.com/photo-1428515613728-6b4607e44363?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80" 
                alt="Chef at work" 
                className="img-fluid"
              />
              <div className="gallery-overlay">
                <h4>Master Chefs</h4>
              </div>
            </div>
            <div className="gallery-item animate-on-scroll">
              <img 
                src="https://images.unsplash.com/photo-1544148103-0773bf10d330?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80" 
                alt="Signature dishes" 
                className="img-fluid"
              />
              <div className="gallery-overlay">
                <h4>Signature Creations</h4>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="container">
          <div className="cta-content text-center animate-on-scroll">
            <h2>Ready to Experience Excellence?</h2>
            <p>Join us for an unforgettable culinary journey</p>
            <div className="cta-buttons">
              {!isAuthed ? (
                <>
                  <Link to="/register" className="btn btn-primary btn-lg">
                    Make a Reservation
                  </Link>
                  <Link to="/menu" className="btn btn-outline-light btn-lg">
                    Browse Menu
                  </Link>
                </>
              ) : (
                <Link to="/menu" className="btn btn-primary btn-lg">
                  Order Now
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
