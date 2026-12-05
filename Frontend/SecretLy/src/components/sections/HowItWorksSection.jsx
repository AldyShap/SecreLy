import Reveal from "../Reveal.jsx"

export default function HowItWorksSection() {
  return (
    <>
      <section className="how-section" id="how-it-works" aria-labelledby="how-title">
        <div className="how-inner shell">
          <Reveal as="div" className="how-intro">
            <div className="eyebrow eyebrow-light">
              <span className="eyebrow-mark" aria-hidden="true" />
              {" Никакой сложной подготовки"}
            </div>
            <h2 id="how-title">
              {"Три шага —"}
              <br />
              <span>
                {"и вы в игре"}
              </span>
            </h2>
            <p>
              {"Комната, участники, подарок. Secretly аккуратно проведёт вас через весь путь."}
            </p>
            <a className="button button-cream" href="#product-preview">
              {"Посмотреть демо комнаты "}
              <span className="button-arrow" aria-hidden="true">
                {"↗"}
              </span>
            </a>
            <span className="how-garland" aria-hidden="true" />
          </Reveal>
          <ol className="step-list">
            <Reveal as="li" className="step-item">
              <span className="step-count">
                {"01"}
              </span>
              <span className="step-icon step-icon-tag" aria-hidden="true">
                {"s"}
              </span>
              <span className="step-content">
                <strong>
                  {"Создайте комнату"}
                </strong>
                <small>
                  {"Придумайте название и дату обмена."}
                </small>
              </span>
              <span className="step-arrow" aria-hidden="true">
                {"↗"}
              </span>
            </Reveal>
            <Reveal as="li" className="step-item">
              <span className="step-count">
                {"02"}
              </span>
              <span className="step-icon step-icon-invite" aria-hidden="true">
                {"↗"}
              </span>
              <span className="step-content">
                <strong>
                  {"Пригласите компанию"}
                </strong>
                <small>
                  {"Делитесь ссылкой и собирайте участников."}
                </small>
              </span>
              <span className="step-arrow" aria-hidden="true">
                {"↗"}
              </span>
            </Reveal>
            <Reveal as="li" className="step-item">
              <span className="step-count">
                {"03"}
              </span>
              <span className="step-icon step-icon-seal" aria-hidden="true">
                {"✦"}
              </span>
              <span className="step-content">
                <strong>
                  {"Узнайте своё имя"}
                </strong>
                <small>
                  {"Получите личное назначение и выберите подарок."}
                </small>
              </span>
              <span className="step-arrow" aria-hidden="true">
                {"↗"}
              </span>
            </Reveal>
          </ol>
        </div>
      </section>
    </>
  )
}
