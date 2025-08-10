import { Switch as HeadlessSwitch } from "@headlessui/react";

interface Props {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
}

export const Switch = ({ checked, onCheckedChange }: Props) => {
  return (
    <HeadlessSwitch
      checked={checked}
      onChange={onCheckedChange}
      className={`relative inline-flex h-6 w-11 items-center rounded-full ${checked ? 'bg-blue-600' : 'bg-gray-300'}`}
    >
      <span
        className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${checked ? 'translate-x-6' : 'translate-x-1'}`}
      />
    </HeadlessSwitch>
  );
};

