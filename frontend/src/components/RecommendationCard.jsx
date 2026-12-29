import { FaBrain } from "react-icons/fa";

function RecommendationCard({ status }) {

  return (

    <div className="bg-gradient-to-r from-blue-600 to-cyan-500 text-white rounded-2xl shadow-lg p-6">

      <div className="flex items-center gap-3 mb-4">

        <FaBrain className="text-3xl" />

        <h2 className="text-2xl font-bold">
          AI Recommendation
        </h2>

      </div>

      <h3 className="text-xl font-semibold">

        Status :
        {" "}
        {status || "Loading..."}

      </h3>

      <p className="mt-4 leading-7">

        {status === "Healthy"
          ? "Your latest health metrics look good. Continue your regular exercise routine, maintain proper hydration, and aim for 7–8 hours of sleep."
          : "Waiting for health data from the backend. Once data is available, personalized AI recommendations will appear here."}

      </p>

    </div>

  );

}

export default RecommendationCard;