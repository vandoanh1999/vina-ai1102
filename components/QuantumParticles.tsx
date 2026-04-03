import React, { useEffect, useMemo, useState } from "react";
import Particles, { initParticlesEngine } from "@tsparticles/react";
import { loadSlim } from "@tsparticles/slim";

export const QuantumParticles = () => {
  const [init, setInit] = useState(false);

  useEffect(() => {
    initParticlesEngine(async (engine) => {
      await loadSlim(engine);
    }).then(() => {
      setInit(true);
    });
  }, []);

  const options = useMemo(
    () => ({
      background: {
        color: {
          value: "transparent",
        },
      },
      fpsLimit: 120,
      interactivity: {
        events: {
          onClick: {
            enable: true,
            mode: "push",
          },
          onHover: {
            enable: true,
            mode: "attract", // Particles chase the mouse
          },
        },
        modes: {
          push: {
            quantity: 4,
          },
          attract: {
            distance: 300,
            duration: 0.4,
            factor: 5,
            speed: 2,
          },
          grab: {
            distance: 200,
            links: {
              opacity: 0.5,
              color: "#00FFAA"
            }
          },
        },
      },
      particles: {
        color: {
          value: ["#00FFAA", "#FF00FF"],
        },
        links: {
          color: "#00FFAA",
          distance: 120,
          enable: true,
          opacity: 0.15,
          width: 1,
        },
        move: {
          direction: "none",
          enable: true,
          outModes: {
            default: "bounce",
          },
          random: false,
          speed: 2,
          straight: false,
          attract: {
            enable: true, // Particles chase each other
            rotateX: 600,
            rotateY: 1200
          }
        },
        number: {
          density: {
            enable: true,
            area: 800,
          },
          value: 100,
        },
        opacity: {
          value: { min: 0.1, max: 0.5 },
        },
        shape: {
          type: "circle",
        },
        size: {
          value: { min: 1, max: 4 },
        },
      },
      detectRetina: true,
    }),
    [],
  );

  if (init) {
    return (
      <Particles
        id="tsparticles"
        options={options as any}
        className="absolute inset-0 z-0 pointer-events-none"
      />
    );
  }

  return null;
};
