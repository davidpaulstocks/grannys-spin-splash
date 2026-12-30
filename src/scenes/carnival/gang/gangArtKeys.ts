/** The texture keys of a place's marks (the Garden's keep their first names). */
export const gangArtKeys = (placeId: string): { brow: string; scarf: string } =>
  placeId === 'garden'
    ? { brow: 'gang_brow', scarf: 'gang_scarf' }
    : { brow: `gang_brow_${placeId}`, scarf: `gang_scarf_${placeId}` };
