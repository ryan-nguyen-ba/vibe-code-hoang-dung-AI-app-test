// Mock database for testing without MongoDB
const ideas = [];
const users = [];
const scheduledPosts = [];
const webSources = [];
const rules = [];
const contentBriefs = [];
const drafts = [];
const contentPlans = [];
const contentPacks = [];
let idCounter = 1;

class MockModel {
  constructor(data) {
    this.data = { ...data, _id: `mock_${idCounter++}`, createdAt: new Date(), updatedAt: new Date() };
  }

  async save() {
    if (this.collection === 'ideas') {
      ideas.push(this.data);
    } else if (this.collection === 'users') {
      users.push(this.data);
    }
    return this.data;
  }

  async deleteOne() {
    const index = ideas.findIndex(i => i._id === this.data._id);
    if (index > -1) ideas.splice(index, 1);
    return { deletedCount: 1 };
  }
}

const mockDB = {
  connect: async () => {
    console.log('✅ Using Mock Database (In-Memory)');
    console.log('⚠️  Data will NOT persist after restart');
    return true;
  },
  
  Idea: {
    find: async (query = {}) => ideas.filter(i => {
      if (query.user && i.user !== query.user.toString()) return false;
      if (query.status && i.status !== query.status) return false;
      return true;
    }),
    
    findById: async (id) => ideas.find(i => i._id === id),
    
    findOne: async (query) => ideas.find(i => {
      return Object.keys(query).every(key => i[key] === query[key]);
    }),
    
    create: async (data) => {
      const idea = { ...data, _id: `mock_${idCounter++}`, createdAt: new Date(), updatedAt: new Date() };
      ideas.push(idea);
      return { ...idea, populate: async () => idea };
    },
    
    findByIdAndUpdate: async (id, data, options) => {
      const idea = ideas.find(i => i._id === id);
      if (!idea) return null;
      
      // Handle $pull operation (e.g., removing from array)
      if (data.$pull) {
        Object.keys(data.$pull).forEach(key => {
          if (Array.isArray(idea[key])) {
            const valueToRemove = data.$pull[key];
            idea[key] = idea[key].filter(item => item !== valueToRemove);
          }
        });
      } else {
        Object.assign(idea, data, { updatedAt: new Date() });
      }
      
      return { ...idea, populate: async () => idea };
    },
    
    countDocuments: async (query = {}) => {
      return ideas.filter(i => {
        if (query.user && i.user !== query.user.toString()) return false;
        if (query.status && i.status !== query.status) return false;
        return true;
      }).length;
    },
    
    aggregate: async (pipeline) => {
      // Simple aggregation for tags
      const allTags = ideas.flatMap(i => i.tags || []);
      const tagCounts = {};
      allTags.forEach(tag => {
        tagCounts[tag] = (tagCounts[tag] || 0) + 1;
      });
      return Object.entries(tagCounts)
        .map(([tag, count]) => ({ _id: tag, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 10);
    }
  },
  
  User: {
    find: async () => users,
    findById: async (id) => users.find(u => u._id === id),
    findOne: async (query) => users.find(u => {
      return Object.keys(query).every(key => u[key] === query[key]);
    }),
    create: async (data) => {
      const user = { ...data, _id: `mock_${idCounter++}`, createdAt: new Date(), updatedAt: new Date() };
      users.push(user);
      return user;
    },
    select: () => ({
      findOne: async (query) => users.find(u => {
        return Object.keys(query).every(key => u[key] === query[key]);
      })
    })
  },
  
  ScheduledPost: {
    find: async (query = {}) => {
      let results = [...scheduledPosts];
      
      // Filter by status
      if (query.status) {
        results = results.filter(s => s.status === query.status);
      }
      
      // Filter by scheduledFor range
      if (query.scheduledFor) {
        if (query.scheduledFor.$gte) {
          results = results.filter(s => new Date(s.scheduledFor) >= new Date(query.scheduledFor.$gte));
        }
        if (query.scheduledFor.$lte) {
          results = results.filter(s => new Date(s.scheduledFor) <= new Date(query.scheduledFor.$lte));
        }
      }
      
      // Make results chainable but still iterable
      results.populate = () => ({
        populate: () => ({
          sort: (sortBy) => ({
            limit: (n) => results.slice(0, n),
          }),
        }),
      });
      
      return results;
    },
    
    findById: async (id) => {
      const post = scheduledPosts.find(s => s._id === id);
      return post ? {
        ...post,
        populate: () => ({
          populate: () => post,
        }),
      } : null;
    },
    
    findOne: async (query) => scheduledPosts.find(s => {
      return Object.keys(query).every(key => s[key] === query[key]);
    }),
    
    create: async (data) => {
      const post = {
        ...data,
        _id: `schedule_${idCounter++}`,
        analytics: data.analytics || { views: 0, likes: 0, shares: 0, comments: 0, engagementRate: 0 },
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      scheduledPosts.push(post);
      return post;
    },
    
    findByIdAndUpdate: async (id, data, options) => {
      const post = scheduledPosts.find(s => s._id === id);
      if (!post) return null;
      
      // Handle $pull operation (for removing from arrays)
      if (data.$pull) {
        Object.keys(data.$pull).forEach(key => {
          if (Array.isArray(post[key])) {
            const valueToRemove = data.$pull[key];
            post[key] = post[key].filter(item => item !== valueToRemove);
          }
        });
      } else {
        // Regular update
        Object.assign(post, data, { updatedAt: new Date() });
      }
      
      return { ...post };
    },
    
    findByIdAndDelete: async (id) => {
      const index = scheduledPosts.findIndex(s => s._id === id);
      if (index > -1) {
        const deleted = scheduledPosts.splice(index, 1)[0];
        return deleted;
      }
      return null;
    },
    
    aggregate: async (pipeline) => {
      // Simple aggregation for stats by status
      const statusCounts = {};
      scheduledPosts.forEach(post => {
        statusCounts[post.status] = (statusCounts[post.status] || 0) + 1;
      });
      return Object.entries(statusCounts).map(([status, count]) => ({ _id: status, count }));
    },
  },

  WebSource: {
    find: async (query = {}) => {
      let results = [...webSources];
      if (query.user) results = results.filter(w => w.user === query.user.toString());
      if (query.status) results = results.filter(w => w.status === query.status);
      return results.map(w => ({ ...w, populate: async () => w }));
    },
    findById: async (id) => {
      const source = webSources.find(w => w._id === id);
      return source ? { ...source, populate: async () => source } : null;
    },
    findOne: async (query) => {
      const source = webSources.find(w => Object.keys(query).every(key => w[key] === query[key]));
      return source ? { ...source, populate: async () => source } : null;
    },
    create: async (data) => {
      const source = { ...data, _id: `websource_${idCounter++}`, createdAt: new Date(), updatedAt: new Date() };
      webSources.push(source);
      return { ...source, populate: async () => source };
    },
    findByIdAndUpdate: async (id, data) => {
      const source = webSources.find(w => w._id === id);
      if (!source) return null;
      Object.assign(source, data, { updatedAt: new Date() });
      return { ...source, populate: async () => source };
    },
    findByIdAndDelete: async (id) => {
      const index = webSources.findIndex(w => w._id === id);
      if (index > -1) return webSources.splice(index, 1)[0];
      return null;
    },
  },

  Rule: {
    find: async (query = {}) => {
      let results = [...rules];
      if (query.user) results = results.filter(r => r.user === query.user.toString());
      if (query.status) results = results.filter(r => r.status === query.status);
      return results.map(r => ({ ...r, populate: async () => r }));
    },
    findById: async (id) => {
      const rule = rules.find(r => r._id === id);
      return rule ? { ...rule, populate: async () => rule } : null;
    },
    findOne: async (query) => {
      const rule = rules.find(r => Object.keys(query).every(key => r[key] === query[key]));
      return rule ? { ...rule, populate: async () => rule } : null;
    },
    create: async (data) => {
      const rule = { ...data, _id: `rule_${idCounter++}`, createdAt: new Date(), updatedAt: new Date() };
      rules.push(rule);
      return { ...rule, populate: async () => rule };
    },
    findByIdAndUpdate: async (id, data) => {
      const rule = rules.find(r => r._id === id);
      if (!rule) return null;
      Object.assign(rule, data, { updatedAt: new Date() });
      return { ...rule, populate: async () => rule };
    },
    findByIdAndDelete: async (id) => {
      const index = rules.findIndex(r => r._id === id);
      if (index > -1) return rules.splice(index, 1)[0];
      return null;
    },
  },

  ContentBrief: {
    find: async (query = {}) => {
      let results = [...contentBriefs];
      if (query.user) results = results.filter(b => b.user === query.user.toString());
      if (query.status) results = results.filter(b => b.status === query.status);
      return results.map(b => ({ ...b, populate: async () => b }));
    },
    findById: async (id) => {
      const brief = contentBriefs.find(b => b._id === id);
      return brief ? { ...brief, populate: async () => brief } : null;
    },
    findOne: async (query) => {
      const brief = contentBriefs.find(b => Object.keys(query).every(key => b[key] === query[key]));
      return brief ? { ...brief, populate: async () => brief } : null;
    },
    create: async (data) => {
      const brief = { ...data, _id: `brief_${idCounter++}`, createdAt: new Date(), updatedAt: new Date() };
      contentBriefs.push(brief);
      return { ...brief, populate: async () => brief };
    },
    findByIdAndUpdate: async (id, data) => {
      const brief = contentBriefs.find(b => b._id === id);
      if (!brief) return null;
      Object.assign(brief, data, { updatedAt: new Date() });
      return { ...brief, populate: async () => brief };
    },
    findByIdAndDelete: async (id) => {
      const index = contentBriefs.findIndex(b => b._id === id);
      if (index > -1) return contentBriefs.splice(index, 1)[0];
      return null;
    },
  },

  Draft: {
    find: async (query = {}) => {
      let results = [...drafts];
      if (query.user) results = results.filter(d => d.user === query.user.toString());
      if (query.status) results = results.filter(d => d.status === query.status);
      return results.map(d => ({ ...d, populate: async () => d }));
    },
    findById: async (id) => {
      const draft = drafts.find(d => d._id === id);
      return draft ? { ...draft, populate: async () => draft } : null;
    },
    findOne: async (query) => {
      const draft = drafts.find(d => Object.keys(query).every(key => d[key] === query[key]));
      return draft ? { ...draft, populate: async () => draft } : null;
    },
    create: async (data) => {
      const draft = { ...data, _id: `draft_${idCounter++}`, createdAt: new Date(), updatedAt: new Date() };
      drafts.push(draft);
      return { ...draft, populate: async () => draft };
    },
    findByIdAndUpdate: async (id, data) => {
      const draft = drafts.find(d => d._id === id);
      if (!draft) return null;
      Object.assign(draft, data, { updatedAt: new Date() });
      return { ...draft, populate: async () => draft };
    },
    findByIdAndDelete: async (id) => {
      const index = drafts.findIndex(d => d._id === id);
      if (index > -1) return drafts.splice(index, 1)[0];
      return null;
    },
  },

  ContentPlan: {
    find: async (query = {}) => {
      let results = [...contentPlans];
      if (query.user) results = results.filter(cp => cp.user === query.user.toString());
      if (query.idea) results = results.filter(cp => cp.idea === query.idea.toString());
      if (query.status) results = results.filter(cp => cp.status === query.status);
      
      // Handle search query
      if (query.$or) {
        results = results.filter(cp => {
          return query.$or.some(condition => {
            if (condition.content) {
              return cp.content && cp.content.toLowerCase().includes(condition.content.$regex.toLowerCase());
            }
            if (condition.targetAudience) {
              return cp.targetAudience && cp.targetAudience.toLowerCase().includes(condition.targetAudience.$regex.toLowerCase());
            }
            return false;
          });
        });
      }
      
      // Helper to populate a result
      const populateResult = async (result, fields) => {
        const populated = { ...result };
        
        if (fields.includes('idea')) {
          const idea = ideas.find(i => i._id === result.idea);
          if (idea) {
            populated.idea = {
              _id: idea._id,
              title: idea.title,
              description: idea.description,
              content: idea.content,
            };
          }
        }
        
        if (fields.includes('user')) {
          const user = users.find(u => u._id === result.user);
          if (user) {
            populated.user = {
              _id: user._id,
              name: user.name,
              email: user.email,
            };
          }
        }
        
        return populated;
      };
      
      // Create chainable query builder
      let sortOrder = { createdAt: -1 };
      let skipCount = 0;
      let limitCount = Infinity;
      let populateFields = [];
      
      const queryBuilder = {
        populate: (field) => {
          if (typeof field === 'string') {
            populateFields.push(field);
          } else if (typeof field === 'object') {
            // Handle { path: 'idea', select: 'title description' }
            const path = field.path || field;
            populateFields.push(path);
          }
          return queryBuilder;
        },
        sort: (sortBy) => {
          sortOrder = sortBy;
          return queryBuilder;
        },
        skip: (n) => {
          skipCount = n;
          return queryBuilder;
        },
        limit: (n) => {
          limitCount = n;
          return queryBuilder;
        },
        // Execute the query
        then: async (resolve) => {
          // Apply sorting
          const sorted = [...results].sort((a, b) => {
            for (const [key, direction] of Object.entries(sortOrder)) {
              const aVal = a[key];
              const bVal = b[key];
              if (aVal < bVal) return direction === 1 ? -1 : 1;
              if (aVal > bVal) return direction === 1 ? 1 : -1;
            }
            return 0;
          });
          
          // Apply pagination
          const paginated = sorted.slice(skipCount, skipCount + limitCount);
          
          // Populate fields
          const populated = await Promise.all(
            paginated.map(item => populateResult(item, populateFields.length > 0 ? populateFields : ['idea', 'user']))
          );
          
          return resolve(populated);
        },
      };
      
      return queryBuilder;
    },
    
    findById: async (id) => {
      const plan = contentPlans.find(cp => cp._id === id);
      if (!plan) return null;
      
      const populateResult = async (result, fields) => {
        const populated = { ...result };
        
        if (fields.includes('idea')) {
          const idea = ideas.find(i => i._id === result.idea);
          if (idea) {
            populated.idea = {
              _id: idea._id,
              title: idea.title,
              description: idea.description,
              content: idea.content,
            };
          }
        }
        
        if (fields.includes('user')) {
          const user = users.find(u => u._id === result.user);
          if (user) {
            populated.user = {
              _id: user._id,
              name: user.name,
              email: user.email,
            };
          }
        }
        
        return populated;
      };
      
      let populateFields = [];
      
      const queryBuilder = {
        populate: (field) => {
          if (typeof field === 'string') {
            populateFields.push(field);
          } else if (typeof field === 'object') {
            const path = field.path || field;
            populateFields.push(path);
          }
          return queryBuilder;
        },
        then: async (resolve) => {
          const populated = await populateResult(plan, populateFields.length > 0 ? populateFields : ['idea', 'user']);
          return resolve(populated);
        },
      };
      
      return queryBuilder;
    },
    
    findOne: async (query) => {
      const plan = contentPlans.find(cp => {
        return Object.keys(query).every(key => cp[key] === query[key]);
      });
      return plan ? { ...plan, populate: async () => plan } : null;
    },
    
    create: async (data) => {
      const plan = {
        ...data,
        _id: `plan_${idCounter++}`,
        status: data.status || 'draft',
        keyPoints: data.keyPoints || [],
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      contentPlans.push(plan);
      
      return {
        ...plan,
        populate: async (field) => ({
          populate: async (field2) => plan,
        }),
      };
    },
    
    findByIdAndUpdate: async (id, data, options) => {
      const plan = contentPlans.find(cp => cp._id === id);
      if (!plan) return null;
      
      Object.assign(plan, data, { updatedAt: new Date() });
      
      return {
        ...plan,
        populate: (field) => ({
          populate: (field2) => plan,
        }),
      };
    },
    
    countDocuments: async (query = {}) => {
      let results = [...contentPlans];
      if (query.user) results = results.filter(cp => cp.user === query.user.toString());
      if (query.idea) results = results.filter(cp => cp.idea === query.idea.toString());
      if (query.status) results = results.filter(cp => cp.status === query.status);
      return results.length;
    },
  },

  ContentPack: {
    find: async (query = {}) => {
      let results = [...contentPacks];
      if (query.brief_id) results = results.filter(cp => cp.brief_id === query.brief_id.toString());
      if (query.status) results = results.filter(cp => cp.status === query.status);
      if (query.pack_id) results = results.filter(cp => cp.pack_id === query.pack_id);
      
      const populateResult = async (result) => {
        const populated = { ...result };
        
        if (result.brief_id) {
          const brief = contentBriefs.find(b => b._id === result.brief_id);
          if (brief) {
            populated.brief_id = brief;
          }
        }
        
        return populated;
      };
      
      const queryBuilder = {
        populate: (field) => queryBuilder,
        sort: (sortBy) => {
          results.sort((a, b) => {
            for (const [key, direction] of Object.entries(sortBy)) {
              const aVal = a[key];
              const bVal = b[key];
              if (aVal < bVal) return direction === 1 ? -1 : 1;
              if (aVal > bVal) return direction === 1 ? 1 : -1;
            }
            return 0;
          });
          return queryBuilder;
        },
        then: async (resolve) => {
          const populated = await Promise.all(results.map(item => populateResult(item)));
          return resolve(populated);
        },
      };
      
      return queryBuilder;
    },
    
    findById: async (id) => {
      const pack = contentPacks.find(cp => cp._id === id);
      return pack ? { ...pack, populate: async () => pack } : null;
    },
    
    findOne: async (query) => {
      const pack = contentPacks.find(cp => {
        return Object.keys(query).every(key => cp[key] === query[key]);
      });
      
      if (!pack) return null;
      
      // Return pack with save method and populate support
      const packWithMethods = {
        ...pack,
        save: async () => {
          const index = contentPacks.findIndex(p => p._id === pack._id || p.pack_id === pack.pack_id);
          if (index > -1) {
            Object.assign(contentPacks[index], pack, { updatedAt: new Date() });
          }
          return pack;
        },
        populate: async (field) => {
          const populated = { ...pack };
          
          if (field === 'brief_id' && pack.brief_id) {
            const brief = contentBriefs.find(b => b._id === pack.brief_id);
            if (brief) {
              populated.brief_id = brief;
            }
          }
          
          return {
            ...populated,
            save: async () => {
              const index = contentPacks.findIndex(p => p._id === pack._id || p.pack_id === pack.pack_id);
              if (index > -1) {
                Object.assign(contentPacks[index], populated, { updatedAt: new Date() });
              }
              return populated;
            },
          };
        },
      };
      
      return packWithMethods;
    },
    
    create: async (data) => {
      const pack = {
        ...data,
        _id: `pack_${idCounter++}`,
        pack_id: data.pack_id || `pack_${idCounter++}`,
        status: data.status || 'draft',
        draft_content: data.draft_content || '',
        word_count: data.word_count || 0,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      contentPacks.push(pack);
      return {
        ...pack,
        save: async () => {
          const index = contentPacks.findIndex(p => p._id === pack._id);
          if (index > -1) {
            contentPacks[index] = { ...pack, updatedAt: new Date() };
          }
          return pack;
        },
        populate: async () => pack,
      };
    },
    
    findByIdAndUpdate: async (id, data) => {
      const pack = contentPacks.find(cp => cp._id === id);
      if (!pack) return null;
      Object.assign(pack, data, { updatedAt: new Date() });
      return { ...pack, populate: async () => pack };
    },
    
    findByIdAndDelete: async (id) => {
      const index = contentPacks.findIndex(cp => cp._id === id);
      if (index > -1) return contentPacks.splice(index, 1)[0];
      return null;
    },
  },
};

module.exports = mockDB;


