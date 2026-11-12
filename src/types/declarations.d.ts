// Allow importing JSON files in TypeScript
declare module "*.json" {
  const value: any;
  export default value;
}

declare module "*.css";

declare module "mind-ar/dist/mindar-image.prod.js" {
  export type MindARControllerUpdate =
    | { readonly type: "processDone" }
    | {
        readonly type: "updateMatrix";
        readonly targetIndex: number;
        readonly worldMatrix: number[] | null;
      };

  export type MindARControllerOptions = {
    inputWidth: number;
    inputHeight: number;
    maxTrack?: number;
    warmupTolerance?: number | null;
    missTolerance?: number | null;
    filterMinCF?: number | null;
    filterBeta?: number | null;
    debugMode?: boolean;
    onUpdate?: (data: MindARControllerUpdate) => void;
  };

  export class Controller {
    constructor(options: MindARControllerOptions);
    addImageTargetsFromBuffer(buffer: ArrayBuffer): {
      dimensions: Array<[number, number]>;
    };
    dummyRun(input: HTMLVideoElement | HTMLImageElement): Promise<void> | void;
    processVideo(input: HTMLVideoElement): void;
    stopProcessVideo(): void;
    dispose(): void;
  }
}
