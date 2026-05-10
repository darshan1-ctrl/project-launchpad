import { cn } from "@/lib/utils";
import logo from "/app-icon.png";

interface AppLogoProps {
  className?: string;
  size?: number;
  alt?: string;
}

const AppLogo = ({ className, size = 40, alt = "Elevate logo" }: AppLogoProps) => (
  <img
    src={logo}
    alt={alt}
    width={size}
    height={size}
    className={cn("object-contain drop-shadow-md select-none", className)}
    draggable={false}
  />
);

export default AppLogo;
