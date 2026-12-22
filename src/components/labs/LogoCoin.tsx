import itecLogo from "@/assets/brand/itec.webp";
import labsLogo from "@/assets/brand/itec-labs.webp";
import { useScene } from "./useScene";

/** iTec on one side, iTec Labs on the other. */
export function LogoCoin() {
  const { canvasRef, scene } = useScene(async (canvas) => {
    const { createCoinScene } = await import("./three/coin-scene");
    return createCoinScene(canvas, itecLogo, labsLogo);
  });

  return (
    <div className="relative h-56 w-56">
      {!scene && (
        <img
          src={itecLogo}
          alt=""
          width={196}
          height={196}
          className="absolute inset-0 m-auto h-49 w-49"
        />
      )}
      <canvas
        ref={canvasRef}
        role="img"
        aria-label="Logos de iTec Río Cuarto e iTec Labs"
        className="relative h-full w-full cursor-grab touch-pan-y active:cursor-grabbing"
      />
    </div>
  );
}
