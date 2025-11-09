// WelcomePage.tsx
import React from "react";
import styled from "styled-components";

const WelcomePage: React.FC = () => {
  return (
    <Wrapper>
      {/* Background Video */}
      <VideoBackground autoPlay loop muted playsInline>
        <source src="/video.mp4" type="video/mp4" />
      </VideoBackground>

      {/* Overlay for blur */}
      <BlurOverlay />

      {/* Centered Text */}
      <TextOverlay>
        <h1>Welcome to EduOS</h1>
        <p>A Mini OS Simulator for Learning Operating System Concepts</p>
        <p style={{
          marginTop: '2rem',
          fontSize: '1.1rem',
          opacity: 0.9
        }}>
          A collaborative effort of Shristi Bora, Anshuman Dhami, Sanjana, Kiran
        </p>
      </TextOverlay>
    </Wrapper>
  );
};

export default WelcomePage;

/* Styled Components */
const Wrapper = styled.div`
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  border-radius: 12px;
`;

const VideoBackground = styled.video`
  width: 110%;   /* ✅ Slightly zoom in */
  height: 110%;
  object-fit: cover;
  position: absolute;
  top: -5%;
  left: -5%;
  z-index: -2;
`;

const BlurOverlay = styled.div`
  position: absolute;
  inset: 0;
  backdrop-filter: blur(8px);   /* ✅ Adds blur */
  background: rgba(0, 0, 0, 0.25); /* ✅ Dark overlay for better text contrast */
  z-index: -1;
`;

const TextOverlay = styled.div`
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  text-align: center;
  color: white;

  h1 {
    font-size: 3rem;
    font-weight: 700;
    margin-bottom: 1rem;
  }

  p {
    font-size: 1.4rem;
    font-weight: 400;
    max-width: 600px;
    margin: 0 auto;
  }
`;
