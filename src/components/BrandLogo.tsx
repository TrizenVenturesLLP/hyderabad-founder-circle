import logo from "@/assets/trizen-mark.png";
import logoWebp from "@/assets/trizen-mark.webp";
import { cn } from "@/lib/utils";

type BrandLogoProps = {
  className?: string;
  imgClassName?: string;
};

export function BrandLogo({ className, imgClassName }: BrandLogoProps) {
  return (
    <span
      className={cn("inline-flex shrink-0 items-center justify-center overflow-hidden", className)}
    >
      <picture className="flex h-full w-full items-center justify-center">
        <source type="image/webp" srcSet={logoWebp} />
        <img
          src={logo}
          alt="Trizen Community"
          width={40}
          height={35}
          decoding="async"
          className={cn("h-full w-full object-contain", imgClassName)}
        />
      </picture>
    </span>
  );
}
