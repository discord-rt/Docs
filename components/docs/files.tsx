/** The files of a project. `tree` has one in each line, with its purpose after it. */
export function Files({ tree }: { tree: string }) {
  return (
    <div className="not-prose my-6 max-w-[42rem] overflow-x-auto rounded-lg border border-line py-2">
      <table className="w-full">
        <tbody>
          {tree.trim().split("\n").map((line) => {
            const [, name, about] = line.match(/^(\S+)\s+(.*)$/)!;
            return (
              <tr key={name}>
                <th scope="row" className="type-code whitespace-nowrap py-1 pl-5 pr-6 text-left font-medium">{name}</th>
                <td className="py-1 pr-5 text-[0.9375rem] text-soft">{about}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
