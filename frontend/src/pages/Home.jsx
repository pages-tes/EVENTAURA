import React from 'react';
import HeroSection from '../components/home/HeroSection';
import ClubPresentation from '../components/home/ClubPresentation';
import DomainsSection from '../components/home/DomainsSection';
import PastEventsSection from '../components/home/PastEventsSection';
import UpcomingEventsSection from '../components/home/UpcomingEventsSection';

function Home() {
  return (
    <div className="home-page">
      <HeroSection />
      <ClubPresentation />
      <DomainsSection />
      <PastEventsSection />
      <UpcomingEventsSection />
    </div>
  );
}

export default Home;
