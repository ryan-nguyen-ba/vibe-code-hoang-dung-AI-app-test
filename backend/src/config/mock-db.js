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
const documents = [];
const derivativeVersions = [];
const derivatives = [];
const publishEvents = [];
const derivativeTemplates = [];
const contents = [];
let idCounter = 1;

// Helper function to calculate word count and reading time
const calculateContentMetrics = (body) => {
  const words = (body || '').trim().split(/\s+/).filter(w => w.length > 0);
  return {
    word_count: words.length,
    reading_time_minutes: Math.ceil(words.length / 200), // 200 WPM
  };
};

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
      // Filter by user
      if (query.user && i.user !== query.user.toString() && String(i.user) !== String(query.user)) return false;
      
      // Filter by status (support both old and new values during migration)
      if (query.status && i.status !== query.status) return false;
      
      // Filter by priority
      if (query.priority && i.priority !== query.priority) return false;
      
      // Filter by tags (if query.tags is an object with $in)
      if (query.tags && query.tags.$in) {
        const tagArray = Array.isArray(query.tags.$in) ? query.tags.$in : [query.tags.$in];
        const hasMatchingTag = tagArray.some(tag => Array.isArray(i.tags) && i.tags.includes(tag));
        if (!hasMatchingTag) return false;
      }
      
      // Filter by persona
      if (query.persona && query.persona.$regex) {
        const regex = new RegExp(query.persona.$regex, query.persona.$options || 'i');
        if (!regex.test(i.persona || '')) return false;
      }
      
      // Filter by industry
      if (query.industry && query.industry.$regex) {
        const regex = new RegExp(query.industry.$regex, query.industry.$options || 'i');
        if (!regex.test(i.industry || '')) return false;
      }
      
      // Filter by search (if query.$or exists)
      if (query.$or && Array.isArray(query.$or)) {
        const searchMatches = query.$or.some(condition => {
          if (condition.title && condition.title.$regex) {
            const regex = new RegExp(condition.title.$regex, condition.title.$options || 'i');
            return regex.test(i.title || '');
          }
          if (condition.description && condition.description.$regex) {
            const regex = new RegExp(condition.description.$regex, condition.description.$options || 'i');
            return regex.test(i.description || '');
          }
          if (condition.content && condition.content.$regex) {
            const regex = new RegExp(condition.content.$regex, condition.content.$options || 'i');
            return regex.test(i.content || '');
          }
          return false;
        });
        if (!searchMatches) return false;
      }
      
      return true;
    }),
    
    findById: async (id) => ideas.find(i => i._id === id),
    
    findOne: async (query) => ideas.find(i => {
      return Object.keys(query).every(key => i[key] === query[key]);
    }),
    
    create: async (data) => {
      const idea = { 
        ...data, 
        _id: `mock_${idCounter++}`, 
        createdAt: new Date(), 
        updatedAt: new Date(),
        persona: data.persona || '',
        industry: data.industry || '',
      };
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
    find: (query = {}) => {
      let results = [...scheduledPosts];
      
      // Filter by status (support $in operator)
      if (query.status) {
        if (query.status.$in) {
          results = results.filter(s => query.status.$in.includes(s.status));
        } else {
          results = results.filter(s => s.status === query.status);
        }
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
      
      // Create chainable object that mimics Mongoose
      const chainable = {
        _results: results,
        populate: function() { return this; },
        sort: function(sortBy) { 
          if (sortBy === 'scheduledFor' || sortBy === '-scheduledFor') {
            const desc = sortBy.startsWith('-');
            this._results.sort((a, b) => {
              const dateA = new Date(a.scheduledFor);
              const dateB = new Date(b.scheduledFor);
              return desc ? dateB - dateA : dateA - dateB;
            });
          }
          return this; 
        },
        limit: function(n) { 
          return Promise.resolve(this._results.slice(0, n)); 
        },
        then: function(resolve) { 
          return resolve(this._results); 
        },
        catch: function(reject) { return this; }
      };
      
      return chainable;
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
    find: (query = {}) => {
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
            // Extract field name if format is 'field' or 'field select'
            const fieldName = field.split(' ')[0];
            populateFields.push(fieldName);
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
      
      // Helper to populate fields
      const populateFields = async (plan, fields) => {
        const populated = { ...plan };
        
        if (fields.includes('idea') || fields.includes('idea')) {
          const idea = ideas.find(i => i._id === plan.idea);
          if (idea) {
            populated.idea = {
              _id: idea._id,
              title: idea.title,
              description: idea.description,
              content: idea.content,
            };
          }
        }
        
        if (fields.includes('user') || fields.includes('user')) {
          const user = users.find(u => u._id === plan.user);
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
      
      return {
        ...plan,
        populate: async (field) => {
          const fieldName = typeof field === 'string' ? field.split(' ')[0] : field;
          const populated = await populateFields(plan, [fieldName]);
          return {
            populate: async (field2) => {
              const field2Name = typeof field2 === 'string' ? field2.split(' ')[0] : field2;
              return await populateFields(populated, [fieldName, field2Name]);
            },
            ...populated,
          };
        },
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
    
    findByIdAndDelete: async (id) => {
      const index = contentPlans.findIndex(cp => cp._id === id);
      if (index > -1) {
        const deleted = contentPlans.splice(index, 1)[0];
        return deleted;
      }
      return null;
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

  Document: {
    find: async (query = {}) => {
      let results = [...documents];
      
      // Filter by user
      if (query.user) {
        results = results.filter(doc => String(doc.user) === String(query.user));
      }
      
      // Filter by author
      if (query.author) {
        if (query.author instanceof RegExp) {
          results = results.filter(doc => query.author.test(doc.author || ''));
        } else {
          results = results.filter(doc => doc.author === query.author);
        }
      }
      
      // Filter by tags
      if (query.tags && query.tags.$in) {
        const tagArray = Array.isArray(query.tags.$in) ? query.tags.$in : [query.tags.$in];
        results = results.filter(doc => {
          const docTags = doc.tags || [];
          return tagArray.some(tag => docTags.includes(tag));
        });
      }
      
      // Filter by status
      if (query.status) {
        results = results.filter(doc => doc.status === query.status);
      }
      
      // Search in title/content
      if (query.$or && Array.isArray(query.$or)) {
        results = results.filter(doc => {
          return query.$or.some(condition => {
            if (condition.title && condition.title.$regex) {
              const regex = new RegExp(condition.title.$regex, condition.title.$options || 'i');
              return regex.test(doc.title || '');
            }
            if (condition.content && condition.content.$regex) {
              const regex = new RegExp(condition.content.$regex, condition.content.$options || 'i');
              return regex.test(doc.content || '');
            }
            return false;
          });
        });
      }
      
      return results;
    },
    
    findById: async (id) => {
      return documents.find(doc => doc._id === id || doc.id === id);
    },
    
    findOne: async (query) => {
      return documents.find(doc => {
        return Object.keys(query).every(key => {
          if (key === 'user') {
            return String(doc[key]) === String(query[key]);
          }
          return doc[key] === query[key];
        });
      });
    },
    
    create: async (data) => {
      const doc = {
        ...data,
        _id: `doc_${idCounter++}`,
        chunks: data.chunks || [],
        tags: data.tags || [],
        status: data.status || 'draft',
        version: data.version || 1,
        published: data.published || false,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      documents.push(doc);
      return doc;
    },
    
    findByIdAndUpdate: async (id, data, options) => {
      const doc = documents.find(d => d._id === id || d.id === id);
      if (!doc) return null;
      
      Object.assign(doc, data, { updatedAt: new Date() });
      return doc;
    },
    
    findByIdAndDelete: async (id) => {
      const index = documents.findIndex(d => d._id === id || d.id === id);
      if (index > -1) {
        return documents.splice(index, 1)[0];
      }
      return null;
    },
    
    countDocuments: async (query = {}) => {
      const results = await mockDB.Document.find(query);
      return results.length;
    },
  },

  DerivativeVersion: {
    find: async (query = {}) => {
      let results = [...derivativeVersions];
      
      // Filter by user
      if (query.user) {
        results = results.filter(v => String(v.user) === String(query.user));
      }
      
      // Filter by brief_id
      if (query.brief_id !== undefined) {
        if (query.brief_id === null) {
          results = results.filter(v => !v.brief_id);
        } else {
          results = results.filter(v => String(v.brief_id) === String(query.brief_id));
        }
      }
      
      // Filter by pack_id
      if (query.pack_id !== undefined) {
        if (query.pack_id === null) {
          results = results.filter(v => !v.pack_id);
        } else {
          results = results.filter(v => String(v.pack_id) === String(query.pack_id));
        }
      }
      
      return results;
    },
    
    findById: async (id) => {
      return derivativeVersions.find(v => v._id === id || v.id === id);
    },
    
    findOne: async (query) => {
      return derivativeVersions.find(v => {
        return Object.keys(query).every(key => {
          if (key === 'user' || key === 'brief_id' || key === 'pack_id') {
            return String(v[key]) === String(query[key]);
          }
          return v[key] === query[key];
        });
      });
    },
    
    create: async (data) => {
      const version = {
        ...data,
        _id: `version_${idCounter++}`,
        version_number: data.version_number || 1,
        derivatives: data.derivatives || {},
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      derivativeVersions.push(version);
      return version;
    },
    
    findByIdAndUpdate: async (id, data, options) => {
      const version = derivativeVersions.find(v => v._id === id || v.id === id);
      if (!version) return null;
      
      Object.assign(version, data, { updatedAt: new Date() });
      return version;
    },
    
    findByIdAndDelete: async (id) => {
      const index = derivativeVersions.findIndex(v => v._id === id || v.id === id);
      if (index > -1) {
        return derivativeVersions.splice(index, 1)[0];
      }
      return null;
    },
    
    countDocuments: async (query = {}) => {
      const results = await mockDB.DerivativeVersion.find(query);
      return results.length;
    },
  },

  // New Derivative model (per spec)
  Derivative: {
    find: async (query = {}) => {
      let results = [...derivatives];
      
      // Filter by pack_id
      if (query.pack_id) {
        results = results.filter(d => String(d.pack_id) === String(query.pack_id));
      }
      
      // Filter by platform
      if (query.platform) {
        results = results.filter(d => d.platform === query.platform);
      }
      
      return results;
    },
    
    findById: async (id) => {
      return derivatives.find(d => d._id === id || d.id === id);
    },
    
    findOne: async (query) => {
      return derivatives.find(d => {
        return Object.keys(query).every(key => {
          if (key === 'pack_id') {
            return String(d[key]) === String(query[key]);
          }
          return d[key] === query[key];
        });
      });
    },
    
    create: async (data) => {
      // Calculate char/word count if content provided
      let charCount = 0;
      let wordCount = 0;
      if (data.content) {
        const text = Array.isArray(data.content) ? data.content.join(' ') : String(data.content);
        charCount = text.length;
        wordCount = text.trim().split(/\s+/).filter(w => w.length > 0).length;
      }
      
      const derivative = {
        ...data,
        _id: `derivative_${idCounter++}`,
        version: data.version || 1,
        char_count: charCount,
        word_count: wordCount,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      derivatives.push(derivative);
      return derivative;
    },
    
    findByIdAndUpdate: async (id, data, options) => {
      const derivative = derivatives.find(d => d._id === id || d.id === id);
      if (!derivative) return null;
      
      Object.assign(derivative, data, { updatedAt: new Date() });
      return derivative;
    },
    
    findByIdAndDelete: async (id) => {
      const index = derivatives.findIndex(d => d._id === id || d.id === id);
      if (index > -1) {
        return derivatives.splice(index, 1)[0];
      }
      return null;
    },
    
    countDocuments: async (query = {}) => {
      const results = await mockDB.Derivative.find(query);
      return results.length;
    },
  },

  DerivativeTemplate: {
    find: async (query = {}) => {
      let results = [...derivativeTemplates];
      if (query.user) results = results.filter(t => t.user === query.user.toString());
      if (query.platform) results = results.filter(t => t.platform === query.platform);
      if (query.is_default !== undefined) results = results.filter(t => t.is_default === query.is_default);
      if (query.is_active !== undefined) results = results.filter(t => t.is_active === query.is_active);
      if (query._id && query._id.$in) {
        results = results.filter(t => query._id.$in.includes(t._id));
      }
      return results;
    },
    findById: async (id) => {
      return derivativeTemplates.find(t => t._id === id) || null;
    },
    findOne: async (query) => {
      return derivativeTemplates.find(t => {
        if (query._id) return t._id === query._id;
        if (query.user && query.platform) {
          return t.user === query.user.toString() && t.platform === query.platform;
        }
        return Object.keys(query).every(key => t[key] === query[key]);
      }) || null;
    },
    create: async (data) => {
      const template = {
        ...data,
        _id: `template_${idCounter++}`,
        createdAt: new Date(),
        updatedAt: new Date(),
        usage_count: data.usage_count || 0,
      };
      derivativeTemplates.push(template);
      return template;
    },
    findByIdAndUpdate: async (id, data) => {
      const index = derivativeTemplates.findIndex(t => t._id === id);
      if (index > -1) {
        derivativeTemplates[index] = { ...derivativeTemplates[index], ...data, updatedAt: new Date() };
        return derivativeTemplates[index];
      }
      return null;
    },
    findByIdAndDelete: async (id) => {
      const index = derivativeTemplates.findIndex(t => t._id === id);
      if (index > -1) return derivativeTemplates.splice(index, 1)[0];
      return null;
    },
  },

  PublishEvent: {
    find: async (query = {}) => {
      let results = [...publishEvents];
      
      // Filter by user
      if (query.user) {
        results = results.filter(e => String(e.user) === String(query.user));
      }
      
      // Filter by platform
      if (query.platform) {
        results = results.filter(e => e.platform === query.platform);
      }
      
      // Filter by event_type
      if (query.event_type) {
        results = results.filter(e => e.event_type === query.event_type);
      }
      
      // Filter by status
      if (query.status) {
        results = results.filter(e => e.status === query.status);
      }
      
      return results;
    },
    
    findById: async (id) => {
      return publishEvents.find(e => e._id === id || e.id === id);
    },
    
    findOne: async (query) => {
      return publishEvents.find(e => {
        return Object.keys(query).every(key => {
          if (key === 'user') {
            return String(e[key]) === String(query[key]);
          }
          return e[key] === query[key];
        });
      });
    },
    
    create: async (data) => {
      const event = {
        ...data,
        _id: `event_${idCounter++}`,
        event_type: data.event_type || 'derivative.published',
        status: data.status || 'success',
        metadata: data.metadata || {},
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      publishEvents.push(event);
      return event;
    },
    
    findByIdAndUpdate: async (id, data, options) => {
      const event = publishEvents.find(e => e._id === id || e.id === id);
      if (!event) return null;
      
      Object.assign(event, data, { updatedAt: new Date() });
      return event;
    },
    
    findByIdAndDelete: async (id) => {
      const index = publishEvents.findIndex(e => e._id === id || e.id === id);
      if (index > -1) {
        return publishEvents.splice(index, 1)[0];
      }
      return null;
    },
    
    countDocuments: async (query = {}) => {
      const results = await mockDB.PublishEvent.find(query);
      return results.length;
    },
  },

  Content: {
    find: (query = {}) => {
      let results = contents.filter(c => {
        if (query.user && c.user !== query.user.toString() && String(c.user) !== String(query.user)) return false;
        if (query.status && c.status !== query.status) return false;
        if (query.industry && c.industry !== query.industry) return false;
        if (query.persona && c.persona !== query.persona) return false;
        if (query.$or && Array.isArray(query.$or)) {
          const searchMatches = query.$or.some(condition => {
            if (condition.title && condition.title.$regex) {
              const regex = new RegExp(condition.title.$regex, condition.title.$options || 'i');
              return regex.test(c.title || '');
            }
            if (condition.body && condition.body.$regex) {
              const regex = new RegExp(condition.body.$regex, condition.body.$options || 'i');
              return regex.test(c.body || '');
            }
            return false;
          });
          if (!searchMatches) return false;
        }
        return true;
      });
      
      // Create chainable object that mimics Mongoose
      const chainable = {
        _results: results,
        populate: function() { return this; },
        sort: function(sortBy) { 
          if (sortBy && sortBy.createdAt) {
            const desc = sortBy.createdAt === -1;
            this._results.sort((a, b) => {
              const dateA = new Date(a.createdAt);
              const dateB = new Date(b.createdAt);
              return desc ? dateB - dateA : dateA - dateB;
            });
          }
          return this; 
        },
        limit: function(n) { 
          this._limit = n;
          return this;
        },
        skip: function(n) {
          this._skip = n;
          return this;
        },
        then: function(resolve) { 
          let res = this._results;
          if (this._skip) res = res.slice(this._skip);
          if (this._limit) res = res.slice(0, this._limit);
          return resolve(res); 
        },
        catch: function(reject) { return this; }
      };
      
      return chainable;
    },
    
    findById: async (id) => contents.find(c => c._id === id),
    
    findOne: async (query) => contents.find(c => {
      if (query._id && c._id !== query._id) return false;
      if (query.user && String(c.user) !== String(query.user)) return false;
      if (query.pack_id && String(c.pack_id) !== String(query.pack_id)) return false;
      return true;
    }),
    
    create: async (data) => {
      // Auto-calculate word count if not provided
      if (data.body && !data.word_count) {
        const words = data.body.trim().split(/\s+/).filter(w => w.length > 0);
        data.word_count = words.length;
        data.reading_time_minutes = Math.ceil(words.length / 200);
      }
      
      const content = { 
        ...data, 
        _id: `mock_${idCounter++}`, 
        createdAt: new Date(), 
        updatedAt: new Date() 
      };
      contents.push(content);
      return { 
        ...content, 
        populate: async () => content,
        save: async () => content 
      };
    },
    
    findByIdAndUpdate: async (id, update, options = {}) => {
      const index = contents.findIndex(c => c._id === id);
      if (index === -1) return null;
      
      contents[index] = { ...contents[index], ...update, updatedAt: new Date() };
      return contents[index];
    },
    
    findByIdAndDelete: async (id) => {
      const index = contents.findIndex(c => c._id === id);
      if (index === -1) return null;
      return contents.splice(index, 1)[0];
    },
    
    countDocuments: async (query = {}) => {
      // Use the find function but get the direct results
      const finder = mockDB.Content.find(query);
      return new Promise(resolve => finder.then(results => resolve(results.length)));
    },
  },
};

module.exports = mockDB;


