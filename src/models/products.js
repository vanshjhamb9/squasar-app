
const  mongoose = require("mongoose");

const Schema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    price: {
      type: Number,
      required: true,
    },
    task_type: {
      type : String,
      required : true
    },
    category: {
      type : String,
      required : true
    },
    subcategory: {
      type : String,
      required : true
    },
    created_by : {
      type : mongoose.Types.ObjectId,
      ref :  'users',
      required : true,
    },
    images : {
        type : Array,
        default : []
    },
    embedding : [Number], //It will contain embeddings of 1024 dimensions using voyage model
    location: { type: Object }
  },
  { timestamps: true }
);

module.exports = mongoose.model("products", Schema);