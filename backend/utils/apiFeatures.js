// Only these fields / operators may be used in ?field=value or ?field[op]=value
const FILTERABLE = ['status', 'category', 'severity', 'pincode', 'createdAt'];
const OPERATORS = ['gt', 'gte', 'lt', 'lte', 'ne'];

class APIFeatures {
  constructor(query, queryStr) {
    this.query = query;
    this.queryStr = queryStr;
  }

  // 🔍 Search by keyword in title, description, or pincode (using regex)
  search() {
    if (this.queryStr.keyword) {
      const keyword = String(this.queryStr.keyword).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      this.query = this.query.find({
        $or: [
          { title: { $regex: keyword, $options: 'i' } },
          { description: { $regex: keyword, $options: 'i' } },
          { pincode: { $regex: keyword, $options: 'i' } }
        ]
      });
    }
    return this;
  }

  // 🧪 Filtering — whitelisted fields only.
  // ?status=Pending            -> exact match
  // ?severity[gte]=3           -> comparison (Express parses this into { gte: '3' })
  filter() {
    const filterQuery = {};

    Object.entries(this.queryStr).forEach(([field, raw]) => {
      if (!FILTERABLE.includes(field)) return;

      const toValue = (v) => {
        if (field === 'createdAt') {
          return isNaN(Date.parse(v)) ? null : new Date(v);
        }
        if (field === 'severity') {
          return isNaN(v) || v === '' ? null : Number(v);
        }
        return String(v);
      };

      if (raw && typeof raw === 'object') {
        Object.entries(raw).forEach(([op, v]) => {
          if (!OPERATORS.includes(op)) return;
          const value = toValue(v);
          if (value !== null) {
            filterQuery[field] = { ...filterQuery[field], [`$${op}`]: value };
          }
        });
      } else {
        const value = toValue(raw);
        if (value !== null) filterQuery[field] = value;
      }
    });

    this.query = this.query.find(filterQuery);
    return this;
  }

  // 📄 Pagination
  paginate(resPerPage) {
    const currentPage = Number(this.queryStr.page) || 1;
    const skip = resPerPage * (currentPage - 1);

    this.query = this.query.limit(resPerPage).skip(skip);
    return this;
  }
}

module.exports = APIFeatures;
