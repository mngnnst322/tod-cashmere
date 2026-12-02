import Link from "next/link";
import Image from "next/image";
import {
  getArrivalProducts,
} from "@/lib/products";
import { ArrivalCard } from "@/components/arrival-card";
import { getDict } from "@/lib/i18n-server";

const shopLabels = {
  mn: { women: "Эмэгтэй дэлгүүр", men: "Эрэгтэй дэлгүүр" },
  en: { women: "Shop women", men: "Shop men" },
  ru: { women: "Женщинам", men: "Мужчинам" },
  zh: { women: "女士系列", men: "男士系列" },
};

// Brand statement under the hero photo.
const madeIn = {
  mn: { eyebrow: "Монголд үйлдвэрлэв", title: "Монголын хээр тал, нүүдэлчдийн өв соёлоос таны гарт" },
  en: { eyebrow: "Made in Mongolia", title: "From the Mongolian steppe and nomadic heritage to your hands" },
  ru: { eyebrow: "Сделано в Монголии", title: "Из монгольской степи и наследия кочевников — в ваши руки" },
  zh: { eyebrow: "蒙古制造", title: "从蒙古草原与游牧传承，到您手中" },
};


// Photo blocks under the brand line: one large photo beside two small ones,
// women with the large photo on the left, men with it on the right.
const lookLabels = {
  mn: { women: "Эмэгтэй", men: "Эрэгтэй", sale: "Sale" },
  en: { women: "Women", men: "Men", sale: "Sale" },
  ru: { women: "Женщинам", men: "Мужчинам", sale: "Sale" },
  zh: { women: "女士", men: "男士", sale: "Sale" },
};

const lookBlocks = [
  {
    key: "women",
    href: "/categories/women",
    large: "/images/1206306-01.jpg",
    small: ["/images/0701229-1-03.jpg", "/images/0703189.jpg"],
  },
  {
    key: "men",
    href: "/categories/men",
    large: "/images/1207057.jpg",
    small: ["/images/eregtei-tom-90.jpg", "/images/1210048-3.jpg"],
  },
] as const;



export default async function HomePage() {
  const [arrivals, { lang, dict }] = await Promise.all([
    getArrivalProducts(),
    getDict(),
  ]);

  return (
    <>
      {/* `hero--video` lets the header float transparently over the photo. */}
      <section className="hero hero--video hero--photo" id="intro">
        <Image
          className="hero-photo"
          src="/images/front-view-woman-enjoying-time-beach.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
        />
        <div className="hero-photo-shade" aria-hidden="true" />
      </section>

      <section className="made-in">
        <p className="made-in-eyebrow">Cashmere Mongolia, {madeIn[lang].eyebrow}</p>
        <h2 className="made-in-title font-cormorant">{madeIn[lang].title}</h2>
      </section>

      {/* Women and men side by side, staggered: the women's two small photos
          sit above her large one, the men's below his. */}
      <section className="look-grid">
        {lookBlocks.map((block) => {
          const g = block.key === "women" ? "w" : "m";
          return [
            <Link
              key={`${g}-large`}
              href={block.href}
              className="look-card look-card--large"
              style={{ gridArea: `${g}l` }}
            >
              <Image src={block.large} alt="" fill sizes="(max-width: 760px) 100vw, 50vw" />
              <span className="look-card-label look-card-label--line">{lookLabels[lang][block.key]}</span>
            </Link>,
            ...block.small.map((src, j) => (
              <Link
                key={`${g}-${j}`}
                href={j === 0 ? `/sale?gender=${block.key}` : block.href}
                className="look-card"
                style={{ gridArea: `${g}${j === 0 ? "s" : "d"}` }}
              >
                <Image src={src} alt="" fill sizes="(max-width: 760px) 50vw, 25vw" />
                <span className="look-card-label">
                  {j === 0 ? `${lookLabels[lang][block.key]} ${lookLabels[lang].sale}` : shopLabels[lang][block.key]}
                </span>
              </Link>
            )),
          ];
        })}
      </section>

      <section className="section section-muted section--centered-title" id="arrivals">
        <div className="section-header">
          <div>
            <div className="section-title">{dict.arrivalsTitle}</div>
          </div>
          <div className="section-actions">
            <Link href="/arrivals" className="section-link">
              {dict.viewAll}
            </Link>
          </div>
        </div>
        <div className="arrivals-grid container">
          {arrivals.map((product) => (
            <ArrivalCard key={product.id} product={product} />
          ))}
        </div>
      </section>

    </>
  );
}
