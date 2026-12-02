import { listCategories, getFeaturedProducts, listProducts } from "@/lib/products";
import { isUploadedImage } from "@/lib/format";
import { CategoryCard } from "@/components/category-card";
import { ProductCard } from "@/components/product-card";
import { getDict } from "@/lib/i18n-server";

export async function generateMetadata() {
  const { dict } = await getDict();
  return { title: `${dict.categoriesTitle} – Tod Cashmere` };
}

export default async function CategoriesPage() {
  const [all, featured, { dict }, products] = await Promise.all([
    listCategories(),
    getFeaturedProducts(),
    getDict(),
    listProducts(),
  ]);
  // Each tile shows a photo the admin uploaded for the category, else the
  // cover of one of its own products; categories with no products are left out.
  const categories = all
    .map((category) => {
      const first = products.find((p) => p.categorySlug === category.slug && p.image);
      return {
        category,
        image: isUploadedImage(category.image) ? category.image : first?.image,
        count: products.filter((p) => p.categorySlug === category.slug).length,
      };
    })
    .filter((c) => c.count > 0);

  return (
    <>
      <section className="section" id="categories">
        <div className="section-header">
          <div>
            <div className="section-title">{dict.categoriesTitle}</div>
            <div className="section-subtitle">{dict.categoriesSubtitle}</div>
          </div>
        </div>
        <div className="category-grid">
          {categories.map(({ category, image }) => (
            <CategoryCard
              key={category.id}
              category={category}
              image={image}
              href={`/categories/${category.slug}`}
            />
          ))}
        </div>
      </section>

      <section className="section">
        <div className="section-header">
          <div>
            <div className="section-title">{dict.featuredTitle}</div>
            <div className="section-subtitle">{dict.catalogHighlights}</div>
          </div>
        </div>
        <div className="product-row featured-compact">
          <div className="product-list">
            {featured.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
