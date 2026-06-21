/**
 * Understanding Product Types Documentation
 * Guide to different digital product categories on Dev Market
 */

import { DocLayout, DocSection, DocHeading, DocParagraph, DocList, DocNote, DocTable } from '@/components/docs/doc-layout';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Link } from '@inertiajs/react';
import { ArrowRight, Code, Palette, Smartphone, FileText, Database, Globe, Layers } from 'lucide-react';

export default function ProductTypesPage() {
    const productTypes = [
        {
            icon: Code,
            title: 'PHP Scripts',
            description: 'Server-side scripts and applications built with PHP',
            examples: ['CMS solutions', 'E-commerce systems', 'API integrations', 'Admin panels'],
            technologies: ['Laravel', 'CodeIgniter', 'Symfony', 'WordPress'],
        },
        {
            icon: Layers,
            title: 'WordPress',
            description: 'Themes, plugins, and add-ons for WordPress',
            examples: ['Premium themes', 'WooCommerce plugins', 'Page builder addons', 'SEO tools'],
            technologies: ['WordPress', 'WooCommerce', 'Elementor', 'Gutenberg'],
        },
        {
            icon: Code,
            title: 'JavaScript',
            description: 'Frontend and backend JavaScript solutions',
            examples: ['React components', 'Vue.js apps', 'Node.js APIs', 'UI libraries'],
            technologies: ['React', 'Vue.js', 'Angular', 'Node.js', 'Next.js'],
        },
        {
            icon: Smartphone,
            title: 'Mobile Apps',
            description: 'Mobile application templates and components',
            examples: ['iOS templates', 'Android apps', 'Cross-platform', 'App UI kits'],
            technologies: ['React Native', 'Flutter', 'Swift', 'Kotlin'],
        },
        {
            icon: Palette,
            title: 'Graphics & Design',
            description: 'Visual assets and design resources',
            examples: ['UI kits', 'Icon packs', 'Templates', 'Illustrations'],
            technologies: ['Figma', 'Sketch', 'Adobe XD', 'Photoshop'],
        },
        {
            icon: Globe,
            title: 'HTML/CSS',
            description: 'Website templates and styling resources',
            examples: ['Landing pages', 'Admin templates', 'Email templates', 'CSS frameworks'],
            technologies: ['Bootstrap', 'Tailwind CSS', 'Sass', 'HTML5'],
        },
        {
            icon: Database,
            title: 'Databases',
            description: 'Database scripts, migrations, and tools',
            examples: ['SQL scripts', 'NoSQL solutions', 'Database tools', 'Migrations'],
            technologies: ['MySQL', 'PostgreSQL', 'MongoDB', 'Redis'],
        },
        {
            icon: FileText,
            title: 'eBooks & Docs',
            description: 'Educational content and documentation',
            examples: ['Tutorials', 'Guides', 'Code snippets', 'Best practices'],
            technologies: ['Markdown', 'PDF', 'EPUB'],
        },
    ];

    const licenseComparison = [
        ['License Type', 'Personal', 'Commercial', 'Extended'],
        ['Single project use', '✓', '✓', '✓'],
        ['Multiple projects', '✗', '✓', '✓'],
        ['Client projects', '✗', '✓', '✓'],
        ['Redistribution', '✗', '✗', '✓'],
        ['SaaS products', '✗', '✗', '✓'],
    ];

    return (
        <DocLayout
            title="Understanding Product Types"
            description="Explore the different categories of digital products available on Dev Market."
            articleId="product-types"
            readTime="6 min"
            keywords="product types, categories, php scripts, wordpress, javascript, mobile apps, graphics"
        >
            <DocSection>
                <DocParagraph>
                    Dev Market offers a diverse range of digital products to meet various development and design needs. 
                    Understanding the different product types will help you find exactly what you're looking for and 
                    choose products that best fit your project requirements.
                </DocParagraph>

                <DocNote type="info">
                    All products undergo a review process to ensure quality, security, and compliance with our standards.
                </DocNote>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>Product Categories</DocHeading>
                <DocParagraph>
                    Our marketplace is organized into the following main categories:
                </DocParagraph>
                
                <div className="mb-8 grid gap-6">
                    {productTypes.map((type, index) => (
                        <Card key={index} className="border-2">
                            <CardContent className="p-5">
                                <div className="mb-4 flex items-start gap-4">
                                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                                        <type.icon className="h-6 w-6 text-primary" />
                                    </div>
                                    <div className="flex-1">
                                        <h3 className="text-lg font-semibold">{type.title}</h3>
                                        <p className="text-sm text-muted-foreground">{type.description}</p>
                                    </div>
                                </div>
                                
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <div>
                                        <h4 className="mb-2 text-sm font-medium text-muted-foreground">Common Products</h4>
                                        <ul className="space-y-1">
                                            {type.examples.map((example, i) => (
                                                <li key={i} className="flex items-center gap-2 text-sm">
                                                    <ArrowRight className="h-3 w-3 text-primary" />
                                                    {example}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                    <div>
                                        <h4 className="mb-2 text-sm font-medium text-muted-foreground">Technologies</h4>
                                        <div className="flex flex-wrap gap-2">
                                            {type.technologies.map((tech, i) => (
                                                <Badge key={i} variant="secondary" className="text-xs">
                                                    {tech}
                                                </Badge>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>Product Quality Standards</DocHeading>
                <DocParagraph>
                    All products on Dev Market must meet our quality standards before being approved for sale:
                </DocParagraph>
                <DocList items={[
                    'Clean, well-documented code following best practices',
                    'Security review to prevent vulnerabilities',
                    'Working demos or live previews when applicable',
                    'Responsive design for web products',
                    'Cross-browser compatibility',
                    'Regular updates and bug fixes',
                    'Clear documentation and installation guides',
                ]} />
            </DocSection>

            <DocSection>
                <DocHeading level={2}>License Types Overview</DocHeading>
                <DocParagraph>
                    Products on Dev Market are offered with different license types to match your usage needs:
                </DocParagraph>
                <DocTable headers={licenseComparison[0]} rows={licenseComparison.slice(1)} />
                <DocNote type="tip">
                    For detailed information about each license type, see our <Link href="/docs/licenses" className="text-primary hover:underline">License Types Explained</Link> guide.
                </DocNote>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>Choosing the Right Product</DocHeading>
                <DocParagraph>
                    When evaluating products, consider these factors:
                </DocParagraph>
                <div className="space-y-4">
                    <Card className="border">
                        <CardContent className="p-4">
                            <h4 className="mb-2 font-semibold">Compatibility</h4>
                            <p className="text-sm text-muted-foreground">
                                Check that the product is compatible with your technology stack, 
                                framework versions, and server requirements.
                            </p>
                        </CardContent>
                    </Card>
                    <Card className="border">
                        <CardContent className="p-4">
                            <h4 className="mb-2 font-semibold">Reviews & Ratings</h4>
                            <p className="text-sm text-muted-foreground">
                                Read reviews from other buyers to understand real-world experiences 
                                and potential issues with the product.
                            </p>
                        </CardContent>
                    </Card>
                    <Card className="border">
                        <CardContent className="p-4">
                            <h4 className="mb-2 font-semibold">Support & Updates</h4>
                            <p className="text-sm text-muted-foreground">
                                Check the seller's update history and support policy. 
                                Regular updates indicate active maintenance.
                            </p>
                        </CardContent>
                    </Card>
                    <Card className="border">
                        <CardContent className="p-4">
                            <h4 className="mb-2 font-semibold">Documentation Quality</h4>
                            <p className="text-sm text-muted-foreground">
                                Good documentation saves time during implementation. 
                                Look for products with comprehensive guides and examples.
                            </p>
                        </CardContent>
                    </Card>
                </div>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>Product Files & Deliverables</DocHeading>
                <DocParagraph>
                    When you purchase a product, you typically receive:
                </DocParagraph>
                <DocList items={[
                    'Source code files (unencrypted and editable)',
                    'Documentation and installation guides',
                    'Demo content or sample data',
                    'Asset files (images, icons, fonts)',
                    'Configuration files',
                    'License certificate',
                ]} />
                <DocNote type="info">
                    The exact contents vary by product. Check the product page for specific details about what's included.
                </DocNote>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>What's Next?</DocHeading>
                <DocParagraph>
                    Now that you understand the product types available, learn how to make your first purchase:
                </DocParagraph>
                <div className="grid gap-3 sm:grid-cols-2">
                    <Link
                        href="/docs/browse"
                        className="group flex items-center justify-between rounded-lg border p-4 transition-colors hover:border-primary hover:bg-muted/50"
                    >
                        <div>
                            <h4 className="font-semibold">How to Browse Products</h4>
                            <p className="text-sm text-muted-foreground">Master search and filtering</p>
                        </div>
                        <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary" />
                    </Link>
                    <Link
                        href="/docs/purchase"
                        className="group flex items-center justify-between rounded-lg border p-4 transition-colors hover:border-primary hover:bg-muted/50"
                    >
                        <div>
                            <h4 className="font-semibold">Making a Purchase</h4>
                            <p className="text-sm text-muted-foreground">Complete your first order</p>
                        </div>
                        <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary" />
                    </Link>
                    <Link
                        href="/docs/licenses"
                        className="group flex items-center justify-between rounded-lg border p-4 transition-colors hover:border-primary hover:bg-muted/50"
                    >
                        <div>
                            <h4 className="font-semibold">License Types Explained</h4>
                            <p className="text-sm text-muted-foreground">Choose the right license</p>
                        </div>
                        <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary" />
                    </Link>
                    <Link
                        href="/products"
                        className="group flex items-center justify-between rounded-lg border p-4 transition-colors hover:border-primary hover:bg-muted/50"
                    >
                        <div>
                            <h4 className="font-semibold">Browse All Products</h4>
                            <p className="text-sm text-muted-foreground">Start exploring now</p>
                        </div>
                        <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary" />
                    </Link>
                </div>
            </DocSection>
        </DocLayout>
    );
}
