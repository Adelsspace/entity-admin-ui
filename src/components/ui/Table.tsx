import React from "react";

export const TableRoot: React.FC<
  React.PropsWithChildren<{ className?: string }>
> = ({ children, className }) => (
  <div className={className}>
    <table className="min-w-full bg-white border-collapse">{children}</table>
  </div>
);

export const TableHead: React.FC<React.PropsWithChildren> = ({ children }) => (
  <thead className="bg-gray-100">
    <tr>{children}</tr>
  </thead>
);

export const TableBody: React.FC<React.PropsWithChildren> = ({ children }) => (
  <tbody>{children}</tbody>
);

export const TableRow: React.FC<
  React.PropsWithChildren<{ className?: string }>
> = ({ children, className }) => <tr className={className}>{children}</tr>;

export const TableHeaderCell: React.FC<
  React.PropsWithChildren<{ className?: string; onClick?: () => void }>
> = ({ children, className, onClick }) => (
  <th
    onClick={onClick}
    className={"text-left p-2 border-b " + (className || "")}
  >
    {children}
  </th>
);

export const TableCell: React.FC<
  React.PropsWithChildren<{ className?: string }>
> = ({ children, className }) => (
  <td className={"p-2 align-top border-b " + (className || "")}>{children}</td>
);
