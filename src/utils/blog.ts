// Historical contributor guides keep their original URLs.
export const isGuide = ({ id }: { id: string }) =>
  /\/post-[123]\.md$/.test(id);
