type Props = { title: string; className?: string };

export default function SiteWordmark({ title, className = "portfolio-wordmark" }: Props) {
  return <a className={className} href="/" aria-label={`${title} home`}>{title}</a>;
}
