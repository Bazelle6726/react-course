// Comments for this file are in CODE_NOTES.md under "src/components/PageMeta.tsx".
type Favicon = 'home' | 'cart' | 'orders' | 'tracking';

type PageMetaProps = {
    title: string;
    favicon: Favicon;
};

export function PageMeta({ title, favicon }: PageMetaProps) {
    return (
        <>
            <title>{title}</title>
            <link rel="icon" type="image/png" href={`/${favicon}-favicon.png`} />
        </>
    );
}
