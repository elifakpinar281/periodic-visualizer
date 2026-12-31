import { useEffect, useRef, useState } from 'react';
import { sources } from '../data/sources';
import { donationUrl } from '../data/support';
import { Icon } from './Icon';
import { PaperDialog } from './PaperDialog';

export function AboutDialog() {
  const sourcesRef = useRef<HTMLElement>(null);
  const [hasSources, setHasSources] = useState(false);

  useEffect(() => {
    if (hasSources && sourcesRef.current) {
      sourcesRef.current.closest('.about')?.scrollTo({ top: sourcesRef.current.offsetTop - 24, behavior: 'smooth' });
    }
  }, [hasSources]);

  return (
    <PaperDialog titleId="about-me">
      <article className="paper plain">
        <h2 id="about-me">About Me</h2>
        <p>
          Hello! I'm Elif, a scientific developer with a passion for science, mathematics, coding and art. I enjoy bringing these fields together and turning complex scientific concepts into engaging experiences. I believe that visualizations can make abstract ideas easier to understand.
        </p>
        <p>
          Outside of my code editor, I enjoy creating art, writing and learning about different scientific fields. In the future, I hope to become a mathematician who has the creativity to bring numbers and symbols to life. I'm always curious about how things work and how art can help us express and communicate knowledge.
        </p>
        <p>If you're interested in collaborating or have a project in mind, feel free to contact me! :)</p>
        <ul className="contact">
          <li>
            <a href="mailto:elifakpinar2005@gmail.com">
              <Icon name="mail" />
              elifakpinar2005@gmail.com
            </a>
          </li>
          <li>
            <a href="https://at.linkedin.com/in/elif-akpinar-0962433b7" target="_blank" rel="noreferrer">
              <Icon name="profile" />
              LinkedIn
            </a>
          </li>
          <li>
            <a href="https://github.com/elifakpinar281/periodic-visualizer" target="_blank" rel="noreferrer">
              <Icon name="code" />
              GitHub
            </a>
          </li>
          {donationUrl !== '' && (
            <li>
              <a href={donationUrl} target="_blank" rel="noreferrer">
                <Icon name="cup" />
                Support this project
              </a>
            </li>
          )}
        </ul>
        <button className="close" aria-label="Close">
          <Icon name="close" />
        </button>
      </article>
      <article className="paper lined">
        <h2>About This Project</h2>
        <p>
          The Periodic Table Visualizer was created out of my interest in science and my fascination with how interactive 3D experiences can make learning more engaging.
        </p>
        <p>
          The goal is to bring the elements to life through an interactive environment where users can explore their properties and combine them. I believe that education doesn't have to be limited to textbooks. Visual experiences can encourage curiosity, inspire people to learn and make complex concepts more accessible.
        </p>
        <p>This project is an attempt to combine scientific knowledge, programming and creativity to make chemistry a little more fun to explore. :)</p>
        <p>
          <button aria-expanded={hasSources} onClick={() => setHasSources(!hasSources)}>
            Sources
          </button>
        </p>
      </article>
      {hasSources && (
        <article className="paper plain sources" ref={sourcesRef}>
          <h2>Sources</h2>
          <ul>
            {sources.map((source) => (
              <li key={source.url}>
                <h3>{source.used}</h3>
                <p>
                  {source.text}{' '}
                  <a href={source.url} target="_blank" rel="noreferrer">
                    {new URL(source.url).hostname.replace('www.', '')}
                  </a>
                </p>
              </li>
            ))}
          </ul>
          <p>
            The element stories are short summaries of general chemistry knowledge and do not come from one single source. The samples are 3D models and not scans of real objects. The photos of the paper are by Joao Vitor Duarte and Umut Hasanoglu on Unsplash.
          </p>
        </article>
      )}
    </PaperDialog>
  );
}