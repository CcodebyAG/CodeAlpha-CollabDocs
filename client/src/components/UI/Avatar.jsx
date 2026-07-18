
const stringToColor = (str = '') => {
  const colors = [
    '#3B82F6', // blue
    '#8B5CF6', // purple
    '#EC4899', // pink
    '#F59E0B', // yellow
    '#10B981', // green
    '#EF4444', // red
    '#F97316', // orange
    '#06B6D4', // cyan
    '#6366F1', // indigo
    '#14B8A6', // teal
  ];
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  return colors[Math.abs(hash) % colors.length];
};

// Size configurations
const sizes = {
  xs:  'w-6 h-6 text-xs',
  sm:  'w-8 h-8 text-sm',
  md:  'w-10 h-10 text-base',
  lg:  'w-12 h-12 text-lg',
  xl:  'w-16 h-16 text-xl',
  '2xl': 'w-20 h-20 text-2xl',
};

function Avatar({
  name = '',        // user's name — used for initials and color
  src = null,       // optional image URL
  size = 'sm',      // xs, sm, md, lg, xl, 2xl
  shape = 'circle', // circle or square
  border = false,   // show white border (for overlapping avatars)
  title = '',       // tooltip text on hover
  className = '',   // extra classes
  onClick = null,   // click handler
}) {

  // Get first letter of name as initials
  const initials = name
    ? name.trim().charAt(0).toUpperCase()
    : '?';

  // Get background color from name
  const bgColor = stringToColor(name);

  // Shape class
  const shapeClass = shape === 'circle' ? 'rounded-full' : 'rounded-lg';

  // Border class
  const borderClass = border ? 'border-2 border-white' : '';

  // Cursor class
  const cursorClass = onClick ? 'cursor-pointer hover:opacity-80' : '';

  return (
    <div
      className={`
        ${sizes[size]}
        ${shapeClass}
        ${borderClass}
        ${cursorClass}
        ${className}
        flex items-center justify-center
        text-white font-semibold
        shrink-0
        transition-opacity
        select-none
      `}
      style={{ backgroundColor: src ? 'transparent' : bgColor }}
      title={title || name}
      onClick={onClick}
    >
      {src ? (
        // If image URL provided — show image
        <img
          src={src}
          alt={name}
          className={`w-full h-full object-cover ${shapeClass}`}
          onError={(e) => {
            // If image fails to load — hide it and show initials
            e.target.style.display = 'none';
            e.target.parentNode.style.backgroundColor = bgColor;
          }}
        />
      ) : (
        // Otherwise show initials
        <span>{initials}</span>
      )}
    </div>
  );
}

// Avatar Group — shows multiple avatars overlapping
// Used for project members, task assignees etc
export function AvatarGroup({
  users = [],       // array of user objects { name, avatar }
  max = 4,          // max avatars to show before +N
  size = 'sm',      // avatar size
}) {
  const visible = users.slice(0, max);
  const remaining = users.length - max;

  return (
    <div className="flex -space-x-2">
      {visible.map((user, index) => (
        <Avatar
          key={index}
          name={user.name || user.user?.name || ''}
          src={user.avatar || user.user?.avatar || null}
          size={size}
          border={true}
          title={user.name || user.user?.name || ''}
        />
      ))}
      {remaining > 0 && (
        <div className={`
          ${sizes[size]}
          rounded-full
          border-2 border-white
          bg-gray-200
          flex items-center justify-center
          text-gray-600 font-semibold text-xs
        `}>
          +{remaining}
        </div>
      )}
    </div>
  );
}

export default Avatar;