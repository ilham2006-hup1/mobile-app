import Svg, { Path, Circle } from 'react-native-svg';
import { Feather } from '@expo/vector-icons';

export function CartIcon({ size = 20, color = '#ffffff' }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M2.5 3.5H5.2L7.4 14.5C7.6 15.5 8.5 16.2 9.5 16.2H18.2C19.2 16.2 20.1 15.5 20.3 14.5L21.7 7.2H6"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Circle cx="10" cy="20" r="1.5" stroke={color} strokeWidth="2" />
      <Circle cx="18" cy="20" r="1.5" stroke={color} strokeWidth="2" />
    </Svg>
  );
}

export function UserIcon({ size = 18, color = '#ffffff' }) {
  return <Feather name="user" size={size} color={color} />;
}

export function SearchIcon({ size = 18, color = '#73675c' }) {
  return <Feather name="search" size={size} color={color} />;
}

export function CloseIcon({ size = 18, color = '#1f1914' }) {
  return <Feather name="x" size={size} color={color} />;
}

export function TrashIcon({ size = 15, color = '#b91c1c' }) {
  return <Feather name="trash-2" size={size} color={color} />;
}

export function EditIcon({ size = 15, color = '#1f1914' }) {
  return <Feather name="edit-2" size={size} color={color} />;
}

export function PlusIcon({ size = 16, color = '#ffffff' }) {
  return <Feather name="plus" size={size} color={color} />;
}

export function MinusIcon({ size = 14, color = '#1f1914' }) {
  return <Feather name="minus" size={size} color={color} />;
}

export function BagIcon({ size = 18, color = '#ffffff' }) {
  return <Feather name="shopping-bag" size={size} color={color} />;
}

export function SettingsIcon({ size = 18, color = '#1f1914' }) {
  return <Feather name="sliders" size={size} color={color} />;
}

export function LogOutIcon({ size = 16, color = '#ffffff' }) {
  return <Feather name="log-out" size={size} color={color} />;
}
