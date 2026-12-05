import Reveal from "../Reveal.jsx"

export default function FinalCtaSection() {
  return (
    <>
      <section className="final-section shell" aria-labelledby="final-title">
        <Reveal as="div" className="final-panel">
          <span className="final-thread" aria-hidden="true" />
          <svg className="final-gift-scenery" viewBox="0 0 1000 360" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <linearGradient id="ctaGift" x1="0" y1="0" x2="1" y2="1">
                <stop stopColor="#ad4b55" />
                <stop offset="1" stopColor="#672632" />
              </linearGradient>
              <linearGradient id="ctaRibbon" x1="0" y1="0" x2="1" y2="0">
                <stop stopColor="#b99356" />
                <stop offset=".5" stopColor="#f0dfa9" />
                <stop offset="1" stopColor="#a77f42" />
              </linearGradient>
            </defs>
            <g fill="none" stroke="#557451" strokeLinecap="round" strokeWidth="4">
              <path d="M0 54c64 14 78 79 151 86M1000 52c-64 14-78 79-151 86" />
              <path d="m32 66-20-22m44 49L27 77m78 55-13-34m828-32 20-22m-44 49 37-16m-78 55 13-34" />
            </g>
            <g fill="#d4bb7f">
              <circle cx="78" cy="76" r="5" />
              <circle cx="132" cy="119" r="4" />
              <circle cx="922" cy="76" r="5" />
              <circle cx="868" cy="119" r="4" />
              <path d="m225 69 5 11 12 1-9 8 2 12-10-6-10 6 3-12-9-8 12-1Z" />
              <path d="m777 76 4 9 10 1-7 6 2 10-9-5-8 5 2-10-7-6 10-1Z" />
            </g>
            <g transform="translate(55 196) scale(1.12)">
              <path d="M5 40h160v95H5z" fill="#244a38" stroke="#dfc98f" strokeWidth="2" />
              <path d="M72 40h26v95H72zM5 75h160v18H5z" fill="url(#ctaRibbon)" />
              <path d="M84 40c-49 1-47-35-20-34 17 1 20 19 20 34Zm2 0c49 1 47-35 20-34-17 1-20 19-20 34Z" stroke="#e8d4a1" strokeWidth="8" />
            </g>
            <g transform="translate(808 194) scale(1.1)">
              <path d="M5 40h160v95H5z" fill="url(#ctaGift)" stroke="#dfc98f" strokeWidth="2" />
              <path d="M72 40h26v95H72zM5 75h160v18H5z" fill="url(#ctaRibbon)" />
              <path d="M84 40c-49 1-47-35-20-34 17 1 20 19 20 34Zm2 0c49 1 47-35 20-34-17-1-20 19-20 34Z" stroke="#e8d4a1" strokeWidth="8" />
              <path d="M118 101h28v32h-28z" fill="#f4edda" stroke="#c5a56a" />
            </g>
          </svg>
          <svg className="final-wreath" viewBox="0 0 100 100" aria-hidden="true">
            <circle cx="50" cy="50" r="35" fill="none" stroke="#d4bc83" strokeOpacity=".42" />
            <g fill="#365d40">
              <ellipse cx="50" cy="15" rx="4.2" ry="10" />
              <ellipse cx="50" cy="15" rx="4.2" ry="10" transform="rotate(30 50 50)" />
              <ellipse cx="50" cy="15" rx="4.2" ry="10" transform="rotate(60 50 50)" />
              <ellipse cx="50" cy="15" rx="4.2" ry="10" transform="rotate(90 50 50)" />
              <ellipse cx="50" cy="15" rx="4.2" ry="10" transform="rotate(120 50 50)" />
              <ellipse cx="50" cy="15" rx="4.2" ry="10" transform="rotate(150 50 50)" />
              <ellipse cx="50" cy="15" rx="4.2" ry="10" transform="rotate(180 50 50)" />
              <ellipse cx="50" cy="15" rx="4.2" ry="10" transform="rotate(210 50 50)" />
              <ellipse cx="50" cy="15" rx="4.2" ry="10" transform="rotate(240 50 50)" />
              <ellipse cx="50" cy="15" rx="4.2" ry="10" transform="rotate(270 50 50)" />
              <ellipse cx="50" cy="15" rx="4.2" ry="10" transform="rotate(300 50 50)" />
              <ellipse cx="50" cy="15" rx="4.2" ry="10" transform="rotate(330 50 50)" />
            </g>
            <g fill="#873441">
              <circle cx="69" cy="20" r="3.8" />
              <circle cx="75" cy="25" r="3.1" />
              <circle cx="66" cy="28" r="2.8" />
            </g>
            <path d="M69 17c-5-8-11-3-5 1 3 2 5 2 5 2Zm1 0c5-8 11-3 5 1-3 2-5 2-5 2Z" fill="#c6a66b" />
          </svg>
          <span className="final-seal" aria-hidden="true">
            {"s"}
          </span>
          <div className="eyebrow eyebrow-light">
            <span className="eyebrow-mark" aria-hidden="true" />
            {" Праздник начинается с компании"}
          </div>
          <h2 id="final-title">
            {"Кому вы подарите"}
            <br />
            <span>
              {"немного волшебства?"}
            </span>
          </h2>
          <p>
            {"Загляните в демо-комнату и представьте свой зимний вечер."}
          </p>
          <a className="button button-cream" href="#product-preview">
            {"Открыть демо комнаты "}
            <span className="button-arrow" aria-hidden="true">
              {"↗"}
            </span>
          </a>
          <span className="final-footnote">
            {"Демонстрация работает без регистрации"}
          </span>
        </Reveal>
      </section>
    </>
  )
}
