import * as React from "react";

interface Props {
  name: string;
  placeholder: string;
  inp: string;
  inpSetter: React.Dispatch<React.SetStateAction<string>>;
}

export default function InputComponent({name,placeholder, inp, inpSetter }: Props) {
  return (
    <div className="flex flex-col w-full px-6 gap-y-2">
      <label htmlFor={name} >
          {name}
      </label>
      <input
        type="text"
        name={name}
        id="username"
        placeholder={placeholder}
        defaultValue={inp}
        onChange={() => inpSetter(inp)}
        className="border-2 border-torquise-600 rounded-[5px] w-full p-2 bg-gray-200 focus:outline-none focus:border-torquise-400 transition-all"
        required
      />
    </div>
  );
}
