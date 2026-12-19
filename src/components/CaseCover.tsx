import Image from "next/image";

type CaseCoverProps = {
  logo: string;
  alt: string;
  width: number;
  height: number;
};

/** Case study cover: the client's logo on a soft tint until real screenshots are added. */
export default function CaseCover({ logo, alt, width, height }: CaseCoverProps) {
  return (
    <div className="flex aspect-[16/7] w-full items-center justify-center rounded-3xl bg-[#E6F1F3] p-10 md:p-16">
      <Image src={logo} alt={alt} width={width} height={height} className="max-h-full w-auto object-contain" />
    </div>
  );
}
