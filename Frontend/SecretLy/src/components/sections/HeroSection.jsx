import Reveal from "../Reveal.jsx"
import NewYearCountdown from "../NewYearCountdown.jsx"
import heroIllustration from "../../assets/hero-illustration.svg"

export default function HeroSection() {
  return (
    <>
      <section className="hero shell" id="top" aria-labelledby="hero-title">
        <svg className="hero-canopy" viewBox="0 0 1440 190" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="canopyPine" x1="0" y1="0" x2="1" y2="1">
              <stop stopColor="#264f39" />
              <stop offset="1" stopColor="#55724b" />
            </linearGradient>
            <radialGradient id="canopyGlow">
              <stop stopColor="#ffe6a2" />
              <stop offset=".28" stopColor="#e8c66f" />
              <stop offset="1" stopColor="#b88745" />
            </radialGradient>
            <filter id="canopyLight" x="-.8" y="-.8" width="2.6" height="2.6">
              <feGaussianBlur stdDeviation="5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          <path d="M3 16C177 14 234 117 391 115c173-2 210-101 380-100 170 1 223 98 378 98 118 0 170-72 288-87" fill="none" stroke="#8f7548" strokeOpacity=".7" strokeWidth="2" />
          <path d="M0 15c82-2 134 25 203 69M0 2c76 13 119 51 164 99M1440 3c-82 7-129 38-189 83m189-67c-72 12-108 55-154 106" fill="none" stroke="url(#canopyPine)" strokeWidth="5" strokeLinecap="round" />
          <g fill="url(#canopyPine)" stroke="#294e39" strokeWidth="1.2" strokeLinejoin="round">
            <path d="m35 32 35 5-19-25 38 14L76 0l47 26 5-21 21 38 35 10-31 7 17 25-39-15-14 25-11-35-34-6 28-8Z" />
            <path d="m1405 24-36 5 17-25-37 15 11-26-46 28-4-21-22 38-34 10 30 7-16 25 38-15 14 25 12-35 33-6-27-8Z" />
          </g>
          <g fill="none" stroke="#71855a" strokeWidth="2" strokeLinecap="round">
            <path d="m58 35-25-9m35 12L50 19m58 10L89 7m27 21 2-24m1227 25 26-10m-36 13 43-28m-58 26 21-21m-29 25-1-24m-1187 29-8 22m1290-22 8 22" />
          </g>
          <g fill="url(#canopyGlow)" filter="url(#canopyLight)">
            <circle cx="72" cy="43" r="5" />
            <circle cx="168" cy="91" r="4" />
            <circle cx="260" cy="113" r="5" />
            <circle cx="370" cy="115" r="4" />
            <circle cx="480" cy="83" r="5" />
            <circle cx="586" cy="37" r="4" />
            <circle cx="704" cy="15" r="5" />
            <circle cx="820" cy="34" r="4" />
            <circle cx="938" cy="81" r="5" />
            <circle cx="1053" cy="111" r="4" />
            <circle cx="1164" cy="104" r="5" />
            <circle cx="1274" cy="64" r="4" />
            <circle cx="1372" cy="20" r="5" />
          </g>
          <g fill="#9b3f48">
            <circle cx="173" cy="49" r="4" />
            <circle cx="180" cy="53" r="3" />
            <circle cx="1263" cy="53" r="4" />
            <circle cx="1270" cy="58" r="3" />
          </g>
        </svg>
        <Reveal as="div" className="hero-copy">
          <div className="eyebrow">
            <span className="eyebrow-mark" aria-hidden="true" />
            {" Ваша новогодняя традиция начинается здесь"}
          </div>
          <h1 id="hero-title">
            {"Тайный Санта,"}
            <br />
            <span>
              {"которого ждут."}
            </span>
          </h1>
          <p className="hero-lede">
            {"Создайте комнату, пригласите близких и узнайте, кому готовить подарок. Secretly бережёт интригу, пока вы ждёте праздник."}
          </p>
          <div className="hero-actions">
            <a className="button button-primary" href="#product-preview">
              {"Посмотреть демо комнаты "}
              <span className="button-arrow" aria-hidden="true">
                {"↗"}
              </span>
            </a>
            <a className="quiet-link" href="#how-it-works">
              <span className="play-mark" aria-hidden="true">
                {"▶"}
              </span>
              {" Как это работает"}
            </a>
          </div>
          <div className="hero-caption">
            <span className="caption-seal" aria-hidden="true">
              {"✦"}
            </span>
            <span>
              {"Для друзей, семьи и команды"}
            </span>
            <span className="caption-divider" />
            <span>
              {"Без таблиц и лишней суеты"}
            </span>
          </div>
          <NewYearCountdown />
        </Reveal>
        <div className="hero-visual" aria-label="Пример комнаты Secretly с личной карточкой назначения" role="group">
          <div className="hero-halo" aria-hidden="true" />
          <svg className="hero-gift-stage" viewBox="0 0 720 560" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <linearGradient id="giftBurgundy" x1="0" y1="0" x2="1" y2="1">
                <stop stopColor="#a94850" />
                <stop offset="1" stopColor="#6f2635" />
              </linearGradient>
              <linearGradient id="giftGold" x1="0" y1="0" x2="1" y2="1">
                <stop stopColor="#e9d6a1" />
                <stop offset="1" stopColor="#b28b4d" />
              </linearGradient>
              <linearGradient id="giftForest" x1="0" y1="0" x2="1" y2="1">
                <stop stopColor="#55724f" />
                <stop offset="1" stopColor="#244633" />
              </linearGradient>
              <filter id="giftShadow" x="-30%" y="-30%" width="160%" height="180%">
                <feGaussianBlur in="SourceAlpha" stdDeviation="7" />
                <feoffset dy="9" />
                <fecomponenttransfer>
                  <fefunca type="linear" slope=".22" />
                </fecomponenttransfer>
                <feMerge>
                  <feMergeNode />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>
            <g filter="url(#giftShadow)">
              <g transform="translate(14 372) rotate(-8 62 78)">
                <path d="M17 54h112v91H17z" fill="url(#giftForest)" stroke="#e4d3a4" strokeOpacity=".55" />
                <path d="M64 54h19v91H64z" fill="url(#giftGold)" />
                <path d="M17 80h112v17H17z" fill="url(#giftGold)" />
                <path d="M72 55c-43 4-47-28-25-31 15-2 24 14 25 31Zm2 0c42 4 47-28 25-31-15-2-24 14-25 31Z" fill="none" stroke="#e5d3a0" strokeWidth="8" strokeLinecap="round" />
                <path d="m72 54-2 20 12 15 10-14-4-19" fill="#a84850" stroke="#e6d1a0" strokeWidth="2" />
                <circle cx="29" cy="65" r="2" fill="#efd99b" />
                <circle cx="118" cy="130" r="2" fill="#efd99b" />
              </g>
              <g transform="translate(585 400) rotate(7 56 64)">
                <path d="M8 40h102v78H8z" fill="url(#giftBurgundy)" stroke="#ead6aa" strokeOpacity=".6" />
                <path d="M52 40h16v78H52z" fill="url(#giftGold)" />
                <path d="M8 62h102v13H8z" fill="url(#giftGold)" />
                <path d="M60 41c-33 2-35-23-19-25 12-1 19 12 19 25Zm1 0c32 2 35-23 19-25-12-1-18 12-19 25Z" fill="none" stroke="#e5d3a0" strokeWidth="7" strokeLinecap="round" />
                <path d="m60 40-1 16 10 12 9-12-3-17" fill="#36563e" stroke="#e6d1a0" strokeWidth="2" />
                <path d="M83 83h16v22H83z" fill="#f5efdf" stroke="#d9c89d" />
                <circle cx="83" cy="83" r="3" fill="#c6a66b" />
              </g>
              <g transform="translate(565 293) rotate(11 27 34)">
                <path d="M14 5h25l17 45-31 11L8 16z" fill="#f1ead8" stroke="#c9aa68" strokeWidth="2" />
                <path d="M17 13 47 43" stroke="#9c3d49" strokeWidth="5" />
                <circle cx="19" cy="15" r="3" fill="#bd9b5c" />
                <path d="m30 25 3 6 6 1-5 4 1 6-5-3-6 3 2-6-5-4 7-1Z" fill="#b88d4d" />
              </g>
            </g>
            <g fill="#ba9455">
              <path d="m170 198 5 12 13 1-10 8 3 13-11-7-11 7 3-13-10-8 13-1Z" />
              <path d="m523 232 4 9 10 1-8 6 2 10-8-5-9 5 3-10-8-6 10-1Z" />
              <circle cx="213" cy="286" r="3" />
              <circle cx="500" cy="156" r="2" />
            </g>
            <g stroke="#ae8a4e" strokeWidth="2" fill="none">
              <path d="M588 8c0 58 12 76 32 97" />
              <path d="M607 98c-26-25-6-42 8-22 15-19 33-2 8 23" />
            </g>
            <circle cx="620" cy="120" r="25" fill="url(#giftGold)" stroke="#f1e3bd" strokeWidth="2" />
            <path d="M620 101v38m-19-19h38" stroke="#fff1cd" strokeOpacity=".7" strokeWidth="2" />
          </svg>
          <svg className="hero-evergreen" viewBox="0 0 190 132" aria-hidden="true">
            <path d="M8 124C56 98 112 61 180 8" fill="none" stroke="#315b40" strokeLinecap="round" strokeWidth="3" />
            <g fill="none" stroke="#496f4b" strokeLinecap="round" strokeWidth="2.4">
              <path d="M34 110C29 97 21 89 12 84M39 106C44 94 45 84 43 74M57 96C50 83 42 77 32 73M62 92C69 80 70 70 68 60M81 81C75 68 66 62 56 57M86 77C95 66 97 55 94 45M105 66C98 54 89 47 79 42M110 62C120 51 122 41 119 30M130 51C123 40 114 34 103 29M136 47C145 37 148 26 145 18M154 35C147 26 140 21 131 18" />
            </g>
            <g fill="#873441">
              <circle cx="164" cy="23" r="4" />
              <circle cx="173" cy="18" r="3.5" />
              <circle cx="169" cy="31" r="3" />
            </g>
            <g fill="#e2c681">
              <circle cx="163" cy="22" r="1" />
              <circle cx="172" cy="17" r=".9" />
            </g>
          </svg>
          <span className="hero-bauble" aria-hidden="true">
            <i />
          </span>
          <Reveal as="div" className="hero-room-card">
            <div className="hero-room-top">
              <span className="mini-brand">
                <span className="mini-brand-mark">
                  {"s"}
                </span>
                {" secretly"}
              </span>
              <span className="demo-label">
                <i />
                {" демо-комната"}
              </span>
            </div>
            <div className="room-crumb">
              <span>
                {"КОМНАТА"}
              </span>
              <span className="crumb-dot">
                {"/"}
              </span>
              <span>
                {"СЕЗОН 2026"}
              </span>
            </div>
            <div className="room-heading-row">
              <div>
                <h2>
                  {"Зимний вечер"}
                  <br />
                  {"в «Севере»"}
                </h2>
                <p className="room-date">
                  <span aria-hidden="true">
                    {"✳"}
                  </span>
                  {" Обмен подарками · 24 декабря"}
                </p>
              </div>
              <span className="room-status">
                <i />
                {" Игра идёт"}
              </span>
            </div>
            <div className="hero-room-divider" />
            <div className="room-members-line">
              <div className="avatar-row" aria-hidden="true">
                <span className="avatar avatar-cream">
                  {"А"}
                </span>
                <span className="avatar avatar-rose">
                  {"М"}
                </span>
                <span className="avatar avatar-sage">
                  {"И"}
                </span>
                <span className="avatar avatar-gold">
                  {"Д"}
                </span>
                <span className="avatar avatar-more">
                  {"+4"}
                </span>
              </div>
              <span>
                <strong>
                  {"8 участников"}
                </strong>
                <small>
                  {"ваша компания уже в игре"}
                </small>
              </span>
              <span className="members-arrow" aria-hidden="true">
                {"↗"}
              </span>
            </div>
            <div className="hero-private-peek">
              <span className="peek-envelope" aria-hidden="true">
                <img alt="" src={heroIllustration} />
              </span>
              <span className="peek-copy">
                <small>
                  {"ВАШ ЛИЧНЫЙ СЕКРЕТ"}
                </small>
                <strong>
                  {"Назначение готово"}
                </strong>
                <span>
                  {"его видите только вы"}
                </span>
              </span>
              <span className="peek-lock" aria-hidden="true">
                {"✦"}
              </span>
            </div>
          </Reveal>
          <div className="hero-note">
            <span className="note-seal" aria-hidden="true">
              {"✦"}
            </span>
            <span>
              {"Один подарок."}
              <br />
              <strong>
                {"Одно маленькое чудо."}
              </strong>
            </span>
          </div>
          <span className="hero-spark hero-spark-one" aria-hidden="true">
            {"✧"}
          </span>
          <span className="hero-spark hero-spark-two" aria-hidden="true">
            {"✦"}
          </span>
          <p className="hero-visual-caption">
            <span />
            {" Комната Secretly · демонстрационные данные"}
          </p>
        </div>
        <div className="hero-index" aria-hidden="true">
          <span>
            {"01"}
          </span>
          <i />
          <span>
            {"СОБЕРИТЕ СВОЮ КОМПАНИЮ"}
          </span>
        </div>
      </section>
    </>
  )
}
