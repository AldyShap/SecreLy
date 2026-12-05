import Reveal from "../Reveal.jsx"
import { groupPageDemoGroups } from "../../data/groupPageMockData.js"
import { wishlistDemoItemsByGroup } from "../../data/wishlistMockData.js"

const previewGroup = groupPageDemoGroups["friends-gifts"]
const previewRecipient = previewGroup.members.find((person) => person.id === "marat")
const previewWishlist = wishlistDemoItemsByGroup[previewGroup.id][previewRecipient.id]
const [firstWish, secondWish] = previewWishlist

export default function FeaturesSection({ onSelectDemo }) {
  return (
    <>
      <section className="features-section shell section-pad" id="features" aria-labelledby="features-title">
        <Reveal as="div" className="section-heading features-heading">
          <div>
            <div className="eyebrow">
              <span className="eyebrow-mark" aria-hidden="true" />
              {" Всё для маленького чуда"}
            </div>
            <h2 id="features-title">
              {"Каждая деталь"}
              <br />
              <span>
                {"на своём месте"}
              </span>
            </h2>
          </div>
          <p>
            {"Secretly снимает организационные хлопоты и оставляет вам самое приятное — предвкушение подарка."}
          </p>
        </Reveal>
        <div className="feature-stories">
          <Reveal as="article" className="feature-story invitation-story">
            <div className="story-copy">
              <span className="story-number">
                {"01 / ПРИГЛАШЕНИЕ"}
              </span>
              <h3>
                {"Собрать компанию — дело одного сообщения"}
              </h3>
              <p>
                {"Создайте комнату и поделитесь приглашением. Друзья сами присоединятся к вашей игре."}
              </p>
              <a className="story-link" href="#how-it-works">
                {"Посмотреть шаги "}
                <span aria-hidden="true">
                  {"↗"}
                </span>
              </a>
            </div>
            <div className="story-art invite-preview">
              <div className="invite-preview-top">
                <span className="paper-tag-small" aria-hidden="true">
                  {"s"}
                </span>
                <span>
                  {"secretly приглашает"}
                </span>
                <span className="invite-preview-spark" aria-hidden="true">
                  {"✦"}
                </span>
              </div>
              <div className="invite-preview-body">
                <span className="invite-overline">
                  {`${previewGroup.exchangeDate.replace(" 2026", "").toLocaleUpperCase("ru-RU")} · ${previewGroup.name.toLocaleUpperCase("ru-RU")}`}
                </span>
                <strong>
                  {"У нас будет"}
                  <br />
                  {"Тайный Санта"}
                </strong>
                <span>
                  {previewGroup.name}
                </span>
              </div>
              <div className="invite-preview-bottom">
                <span>
                  <i />
                  {" Пример приглашения · демо"}
                </span>
                <span className="invite-arrow" aria-hidden="true">
                  {"↗"}
                </span>
              </div>
            </div>
          </Reveal>
          <Reveal as="article" className="feature-story wishlist-story">
            <div className="story-art wishlist-preview">
              <div className="wishlist-preview-head">
                <span className="wish-list-mark" aria-hidden="true">
                  {"☷"}
                </span>
                <span>
                  <strong>
                    {`Wishlist ${previewRecipient.name}`}
                  </strong>
                  <small>
                    {"Личный список желаний"}
                  </small>
                </span>
                <span className="wish-preview-seal" aria-label="Приватный список">
                  {"✦"}
                </span>
              </div>
              <div className="wishlist-preview-row">
                <span className="mini-wish-icon mini-book" aria-hidden="true">
                  {"▤"}
                </span>
                <span>
                  <strong>
                    {firstWish.title}
                  </strong>
                  <small>
                    {firstWish.description}
                  </small>
                </span>
                <span className="wish-check" aria-hidden="true">
                  {"✓"}
                </span>
              </div>
              <div className="wishlist-preview-row">
                <span className="mini-wish-icon mini-cup" aria-hidden="true">
                  {"◡"}
                </span>
                <span>
                  <strong>
                    {secondWish.title}
                  </strong>
                  <small>
                    {secondWish.description}
                  </small>
                </span>
                <span className="wish-check" aria-hidden="true">
                  {"✓"}
                </span>
              </div>
              <div className="wishlist-preview-foot">
                <span>
                  {"видит только назначенный даритель"}
                </span>
                <span aria-hidden="true">
                  {"⌁"}
                </span>
              </div>
            </div>
            <div className="story-copy">
              <span className="story-number">
                {"02 / WISHLIST"}
              </span>
              <h3>
                {"Желания вместо догадок"}
              </h3>
              <p>
                {"Ваш получатель заранее расскажет, что любит. Вы выбираете подарок с уверенностью и заботой."}
              </p>
              <a className="story-link" href="#product-preview" onClick={() => onSelectDemo("secret")}>
                {"Увидеть список желаний "}
                <span aria-hidden="true">
                  {"↗"}
                </span>
              </a>
            </div>
          </Reveal>
          <Reveal as="article" className="feature-story assignment-story">
            <div className="story-copy">
              <span className="story-number">
                {"03 / ТАЙНОЕ НАЗНАЧЕНИЕ"}
              </span>
              <h3>
                {"Секрет остаётся между вами"}
              </h3>
              <p>
                {"Каждый участник видит только своего получателя. Даже организатор не узнаёт чужие пары."}
              </p>
              <a className="story-link" href="#product-preview" onClick={() => onSelectDemo("secret")}>
                {"Посмотреть личный экран "}
                <span aria-hidden="true">
                  {"↗"}
                </span>
              </a>
            </div>
            <div className="story-art assignment-preview">
              <div className="assignment-glow" aria-hidden="true" />
              <span className="assignment-top">
                {"ВАШ ЛИЧНЫЙ КОНВЕРТ"}
              </span>
              <div className="assignment-envelope" aria-hidden="true">
                <div className="envelope-back" />
                <div className="envelope-flap" />
                <div className="envelope-letter">
                  <span>
                    {"ЗАПЕЧАТАНО"}
                  </span>
                  <strong>
                    {"Ваш секрет"}
                  </strong>
                  <i>
                    {"✦"}
                  </i>
                </div>
                <div className="envelope-front" />
                <div className="envelope-seal">
                  {"s"}
                </div>
              </div>
              <span className="assignment-caption">
                {"Открыть можно только в своём аккаунте"}
              </span>
            </div>
          </Reveal>
        </div>
        <div className="feature-capabilities" aria-label="Другие возможности Secretly">
          <Reveal as="article" className="capability-card">
            <span className="capability-icon" aria-hidden="true">
              {"⌁"}
            </span>
            <div>
              <h3>
                {"Жеребьёвка с вашими правилами"}
              </h3>
              <p>
                {"Участники задают свои исключения до старта, а результат остаётся личным."}
              </p>
            </div>
            <span className="capability-tag">
              {"ИСКЛЮЧЕНИЯ · ТАЙНА"}
            </span>
          </Reveal>
          <Reveal as="article" className="capability-card">
            <span className="capability-icon" aria-hidden="true">
              {"✉"}
            </span>
            <div>
              <h3>
                {"Анонимный диалог"}
              </h3>
              <p>
                {"Даритель и получатель могут уточнить детали подарка в личном чате."}
              </p>
            </div>
            <span className="capability-tag">
              {"ТОЛЬКО ВАША ПАРА"}
            </span>
          </Reveal>
          <Reveal as="article" className="capability-card">
            <span className="capability-icon" aria-hidden="true">
              {"✦"}
            </span>
            <div>
              <h3>
                {"Подарок уже в пути"}
              </h3>
              <p>
                {"Общий прогресс показывает только количество подготовленных и вручённых подарков."}
              </p>
            </div>
            <span className="capability-tag">
              {"ТОЛЬКО АГРЕГАТЫ"}
            </span>
          </Reveal>
        </div>
      </section>
    </>
  )
}
