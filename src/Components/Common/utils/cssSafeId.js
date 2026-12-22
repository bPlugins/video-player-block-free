// An id goes into a selector inside <style>, so drop whatever could end it.
export const cssSafeId = (id) => String(id || '').replace(/[^\w\u00a0-\uffff-]/g, '');

export default cssSafeId;
