interface ButtonProps {
    icon?: React.ComponentType<{ className?: string }>;
    text: string;
    style?:string;
    onClick: () => void;
  }
  
  function Button({ icon: Icon, text, onClick }: ButtonProps) {
    return (
      <button
        className="flex items-center gap-2 px-2 py-1 uppercase hover:bg-green-500 hover:rounded-2xl active:bg-green-500 active:rounded-2xl"
        onClick={onClick}
      >
        {Icon && <Icon className="h-4 w-4" />}
        <span>{text}</span>
      </button>
    );
  }
  
  export default Button;