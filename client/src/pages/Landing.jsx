import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errMsg } from '../api/axios';
import { CATEGORIES, rs } from '../constants';
import ParticlesBackground from '../components/ParticlesBackground';

const categories = [
  { icon: '⌂', title: CATEGORIES[0], detail: 'Repairs, cleaning and everyday home help.' },
  { icon: '✚', title: CATEGORIES[1], detail: 'Care and wellness services at your doorstep.' },
  { icon: '✦', title: CATEGORIES[2], detail: 'Find local tutors for the subjects that matter.' },
];

const steps = [
  { number: '01', title: 'Choose a service', detail: 'Browse trusted help for your home, health or learning.' },
  { number: '02', title: 'Pick a time', detail: 'Choose an available one-hour slot that works for you.' },
  { number: '03', title: 'Follow every update', detail: 'Track your booking and get notified as it progresses.' },
];

export default function Landing({ theme }) {
  const [services, setServices] = useState([]);
  const [servicesLoading, setServicesLoading] = useState(true);
  const [servicesError, setServicesError] = useState('');
  const [servicesRequest, setServicesRequest] = useState(0);

  useEffect(() => {
    let active = true;
    setServicesLoading(true);
    setServicesError('');
    api.get('/services')
      .then(({ data }) => { if (active) setServices(data.services); })
      .catch((error) => { if (active) setServicesError(errMsg(error)); })
      .finally(() => { if (active) setServicesLoading(false); });
    return () => { active = false; };
  }, [servicesRequest]);

  return (
    <div className="public-landing">
      <section className="home-hero landing-hero">
        <ParticlesBackground theme={theme} embedded />
        <div className="hero-copy landing-copy">
          <span className="hero-eyebrow"><span className="status-pulse" /> YOUR CITY, TAKEN CARE OF</span>
          <h1>Good help.<br /><span>Right at home.</span></h1>
          <p>Book trusted home, health and tutoring professionals in a few easy steps. Local care, made simple.</p>
          <div className="landing-actions">
            <Link to="/register" className="hero-cta">Create your account <span aria-hidden="true">→</span></Link>
            <Link to="/login" className="landing-login-link">Already with us? <b>Sign in</b></Link>
          </div>
          <div className="hero-proof">
            <span className="proof-avatars"><i>⌂</i><i>✚</i><i>✦</i></span>
            <span><b>Good people, close by.</b><small>Home · Health · Tutoring</small></span>
          </div>
        </div>
        <div className="hero-art landing-art" aria-hidden="true">
          <div className="hero-glow" />
          <div className="hero-ring ring-a" />
          <div className="hero-ring ring-b" />
          <div className="hero-center"><span>✳</span><b>SAHULAT</b><small>Here when you need us</small></div>
          <div className="hero-float float-top"><span className="float-icon icon-coral">⌂</span><span><b>Home services</b><small>Reliable help, nearby</small></span><i>✓</i></div>
          <div className="hero-float float-bottom"><span className="float-icon icon-orange">✚</span><span><b>Health & wellness</b><small>Care comes to you</small></span></div>
          <span className="art-spark art-spark-a">✦</span>
          <span className="art-spark art-spark-b">✳</span>
        </div>
        <div className="hero-footer">
          <span><b>01</b> verified professionals</span>
          <span><b>02</b> simple booking</span>
          <span><b>03</b> updates at every step</span>
        </div>
      </section>

      <section className="landing-section" data-reveal>
        <div className="landing-section-heading">
          <span className="section-kicker">LOCAL HELP, ALL IN ONE PLACE</span>
          <h2 className="section-title">What can we help with?</h2>
          <p>Find the right support for your everyday needs.</p>
        </div>
        <div className="landing-category-grid">
          {categories.map((category, index) => (
            <article key={category.title} className={`card landing-category-card category-mark-${index + 1}`}>
              <span className="category-mark">{category.icon}</span>
              <h3>{category.title}</h3>
              <p>{category.detail}</p>
              <a href={`#services-${index + 1}`}>Explore services <span aria-hidden="true">→</span></a>
            </article>
          ))}
        </div>
      </section>

      <section className="landing-section" id="services">
        <div className="landing-section-heading">
          <span className="section-kicker">SERVICES AVAILABLE NEAR YOU</span>
          <h2 className="section-title">Explore our services</h2>
          <p>Browse services and prices, then create an account to book.</p>
        </div>
        {servicesError ? (
          <p className="err text-center" role="alert">
            Could not load services: {servicesError}{' '}
            <button type="button" className="font-semibold underline" onClick={() => setServicesRequest((request) => request + 1)}>Try again</button>
          </p>
        ) : servicesLoading ? (
          <p className="text-center text-sm text-slate-500" role="status">Loading services…</p>
        ) : services.length === 0 ? (
          <p className="text-center text-sm text-slate-500">No services are available right now.</p>
        ) : CATEGORIES.map((category, index) => {
          const categoryServices = services.filter((service) => service.category === category);
          if (categoryServices.length === 0) return null;
          return (
            <section key={category} id={`services-${index + 1}`} className="category-section">
              <div className="section-heading">
                <span className={`category-mark category-mark-${index + 1}`}>{categories[index].icon}</span>
                <div><span className="section-kicker">EXPLORE SAHULAT</span><h3 className="section-title">{category}</h3></div>
                <span className="section-count">{categoryServices.length} services</span>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {categoryServices.map((service) => (
                  <article key={service._id} className={`card service-card service-card-${index + 1} flex flex-col justify-between gap-4`}>
                    <div className="service-card-top">
                      {service.imageUrl
                        ? <img className="service-image" src={service.imageUrl} alt={service.name} loading="lazy" />
                        : <span className="service-icon" aria-hidden="true">{categories[index].icon}</span>}
                      <span className="service-arrow" aria-hidden="true">↗</span>
                    </div>
                    <div><p className="font-bold">{service.name}</p><p className="mt-1 text-sm text-slate-600">{service.description}</p></div>
                    <div className="service-card-bottom">
                      <span className="service-price">{rs(service.price)}<small> / visit</small></span>
                      <Link className="btn-primary" to="/register">Sign up to book <span aria-hidden="true">→</span></Link>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          );
        })}
      </section>

      <section className="landing-section landing-how" data-reveal>
        <div className="landing-section-heading">
          <span className="section-kicker">A FEW SIMPLE STEPS</span>
          <h2 className="section-title">Getting help feels easy.</h2>
        </div>
        <div className="landing-steps">
          {steps.map((step) => (
            <article key={step.number} className="landing-step">
              <span>{step.number}</span>
              <h3>{step.title}</h3>
              <p>{step.detail}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="landing-bottom-cta" data-reveal>
        <div>
          <span className="section-kicker">READY WHEN YOU ARE</span>
          <h2>Make room for what matters.</h2>
          <p>Start with Sahulat and find trusted help in your neighbourhood.</p>
        </div>
        <div className="landing-actions">
          <Link to="/register" className="hero-cta">Get started <span aria-hidden="true">→</span></Link>
          <Link to="/login" className="landing-login-link">Sign in</Link>
        </div>
      </section>
    </div>
  );
}
