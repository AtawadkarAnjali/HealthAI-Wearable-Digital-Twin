import { motion } from "framer-motion";

function HealthCard({
  title,
  value,
  unit,
  color,
  icon,
}) {
  return (
    <motion.div
      whileHover={{ scale: 1.05 }}
      className="bg-white rounded-2xl shadow-lg p-6"
    >
      <div className="flex justify-between items-center">

        <div>

          <h2 className="text-gray-500 text-lg">
            {title}
          </h2>

          <h1
            className="text-4xl font-bold mt-4"
            style={{ color: color }}
          >
            {value}

            <span className="text-lg ml-2">
              {unit}
            </span>

          </h1>

        </div>

        <div
          className="text-5xl"
          style={{ color: color }}
        >
          {icon}
        </div>

      </div>
    </motion.div>
  );
}

export default HealthCard;