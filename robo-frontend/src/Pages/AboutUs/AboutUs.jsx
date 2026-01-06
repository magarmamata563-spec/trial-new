import React from "react";
import { FaLightbulb, FaCheckCircle, FaUsers, FaLeaf, FaBullseye, FaEye } from "react-icons/fa";
import './AboutUs.css';
import Header from "../../components/Header/Header";
import Footer from "../../components/Footer/Footer";

function AboutUs() {
  return (
    <>
      <Header />
      <div className="bg-[var(--color-background)] text-[var(--color-text-primary)]">

        {/* HERO SECTION */}
        <section className="about-hero text-[var(--color-text-light)] py-24 shadow-lg relative">
          <div className="container mx-auto text-center px-6 relative z-10">
            <h1 className="text-6xl font-extrabold mb-6 tracking-wide drop-shadow-lg">
              Who We Are
            </h1>

            <p className="text-xl max-w-3xl mx-auto opacity-90 leading-relaxed font-light">
              Robotics is dedicated to delivering innovative, high-quality robotics accessories
              for enthusiasts and professionals. Our vision has been to make robotics
              accessible to everyone helping you build smarter, faster, and better.
            </p>
          </div>
        </section>

        {/* MISSION & VISION SECTION */}
        <section className="py-24 bg-[var(--color-background-alt)] px-6">
          <div className="container mx-auto max-w-5xl text-center">
            <div className="section-title-wrapper">
              <h2 className="text-4xl font-bold text-[var(--color-text-secondary)]">
                Mission & Vision
              </h2>
            </div>

            <div className="grid md:grid-cols-2 gap-12">

              {/* Mission */}
              <div className="mission-vision-card bg-[var(--color-surface)] p-10 rounded-2xl shadow-xl border border-[var(--color-primary-light)]">
                <div className="flex justify-center mb-6">
                  <FaBullseye size={50} className="text-[var(--color-primary)] icon-glow" />
                </div>
                <h3 className="text-3xl font-bold mb-4 text-[var(--color-text-secondary)]">Our Mission</h3>
                <p className="text-lg opacity-80 leading-relaxed">
                  To provide innovative and reliable robotics accessories that empower
                  builders, creators, and engineers across the globe.
                </p>
              </div>

              {/* Vision */}
              <div className="mission-vision-card bg-[var(--color-surface)] p-10 rounded-2xl shadow-xl border border-[var(--color-primary-light)]">
                <div className="flex justify-center mb-6">
                  <FaEye size={50} className="text-[var(--color-primary)] icon-glow" />
                </div>
                <h3 className="text-3xl font-bold mb-4 text-[var(--color-text-secondary)]">Our Vision</h3>
                <p className="text-lg opacity-80 leading-relaxed">
                  To become the leading global hub for robotics innovation, learning, and creativity.
                </p>
              </div>

            </div>
          </div>
        </section>

        {/* VALUES SECTION */}
        <section className="py-24 px-6 bg-[var(--color-surface)]">
          <div className="container mx-auto max-w-6xl text-center">
            <div className="section-title-wrapper">
              <h2 className="text-4xl font-bold text-[var(--color-primary-dark)]">
                Our Core Values
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">

              {/* Innovation */}
              <div className="value-card p-8 rounded-2xl bg-[var(--color-primary)] text-[var(--color-text-light)] shadow-lg transition transform hover:-translate-y-2">
                <FaLightbulb size={40} className="mx-auto mb-4 icon-glow" />
                <h4 className="font-bold text-xl mb-3">Innovation</h4>
                <p className="text-sm opacity-90 leading-relaxed">
                  We embrace creativity and tech-driven progress.
                </p>
              </div>

              {/* Quality */}
              <div className="value-card p-8 rounded-2xl bg-[var(--color-primary)] text-[var(--color-text-light)] shadow-lg transition transform hover:-translate-y-2">
                <FaCheckCircle size={40} className="mx-auto mb-4 icon-glow" />
                <h4 className="font-bold text-xl mb-3">Quality</h4>
                <p className="text-sm opacity-90 leading-relaxed">
                  Every product meets high standards of performance.
                </p>
              </div>

              {/* Customer Focus */}
              <div className="value-card p-8 rounded-2xl bg-[var(--color-primary)] text-[var(--color-text-light)] shadow-lg transition transform hover:-translate-y-2">
                <FaUsers size={40} className="mx-auto mb-4 icon-glow" />
                <h4 className="font-bold text-xl mb-3">Customer Focus</h4>
                <p className="text-sm opacity-90 leading-relaxed">
                  Our customers remain at the heart of our decisions.
                </p>
              </div>

              {/* Sustainability */}
              <div className="value-card p-8 rounded-2xl bg-[var(--color-primary)] text-[var(--color-text-light)] shadow-lg transition transform hover:-translate-y-2">
                <FaLeaf size={40} className="mx-auto mb-4 icon-glow" />
                <h4 className="font-bold text-xl mb-3">Sustainability</h4>
                <p className="text-sm opacity-90 leading-relaxed">
                  We commit to responsible and eco-friendly practices.
                </p>
              </div>

            </div>
          </div>
        </section>

      </div>
      <Footer />
    </>
  );
}

export default AboutUs;
