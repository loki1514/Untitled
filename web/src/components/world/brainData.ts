// Real anatomy, not a procedural guess.
//  • Brain surface: NIH 3D "Full brain" (3DPX-000320, Benjamin Menard; from T1 MRI of a 38-year-old), CC BY-NC-SA 4.0.
//    Sampled offline into 26k surface points with normals + fold depth (public/brain/brain-points.bin).
//  • Neuron: a reconstructed human layer 2/3 pyramidal cell, NeuroMorpho.Org "Fig1b_140312-1rm6_pyr"
//    (Tamás lab, doi:10.7554/eLife.18167). Dendrites kept whole; axon reduced to its main trunk, aligned to +X
//    (public/brain/neuron.bin). Each vertex carries s: 0 = dendrite tip → 1 = soma → 2 = axon end,
//    which is the path a signal travels when the cell fires.

export type BrainPoints = { pos: Float32Array; normal: Float32Array; depth: Float32Array; count: number };
export type NeuronMorph = { pos: Float32Array; s: Float32Array; segments: number };

export async function loadBrain(): Promise<BrainPoints> {
  const buf = await (await fetch("/brain/brain-points.bin")).arrayBuffer();
  const q = new Int16Array(buf);
  const count = q.length / 7;
  const pos = new Float32Array(count * 3);
  const normal = new Float32Array(count * 3);
  const depth = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    for (let c = 0; c < 3; c++) {
      pos[i * 3 + c] = q[i * 7 + c] / 8000;
      normal[i * 3 + c] = q[i * 7 + 3 + c] / 32767;
    }
    depth[i] = q[i * 7 + 6] / 32767;
  }
  return { pos, normal, depth, count };
}

export async function loadNeuron(): Promise<NeuronMorph> {
  const f = new Float32Array(await (await fetch("/brain/neuron.bin")).arrayBuffer());
  const verts = f.length / 4;
  const pos = new Float32Array(verts * 3);
  const s = new Float32Array(verts);
  for (let i = 0; i < verts; i++) {
    pos[i * 3] = f[i * 4];
    pos[i * 3 + 1] = f[i * 4 + 1];
    pos[i * 3 + 2] = f[i * 4 + 2];
    s[i] = f[i * 4 + 3];
  }
  return { pos, s, segments: verts / 2 };
}
