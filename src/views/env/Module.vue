<template>
	<div style="background-color: white;">
		<el-card>
			<el-tabs
			  v-model="activeName"
			  type="border-card">
			  <el-tab-pane label="服务模块" name="first" >
				  <div class="common-layout">
				      <el-container>
						  <el-card style='margin-bottom: 10px;'>
						  	<el-aside width="300px" style="height: 740px; background-color: white; margin-top: 10px; margin-left: 10px;">
						  	   <el-input v-model="filterServiceText"  placeholder="请输入模块名称" style='width: 290px;'/>
						  	   <el-divider style='margin-top: 10px; margin-bottom: 10px;'/>
						  	   <el-tree 
						  	   ref="treeServiceRef"
						  	   highlight-current
						  	   node-key='id'
						  	   :expand-on-click-node='false'
						  	   @current-change='moduleServiceSelect'
						  	   :current-node-key='selectServiceNode'
						  	   :filter-node-method="filterServiceNode"
						  	   :data='serviceModuleTree' 
						  	   :props="{label: 'name'}" 
						  	   style="height: 580px; overflow-y: auto">
						  	   	<template #default="{ node, data }">
						  	   		<div class="custom-tree-node">
						  	   		  <el-tooltip :content="node.label" v-if='node.label.length > 14'><span class="node-label">{{ node.label.slice(0, 14) }}...</span></el-tooltip>
						  	   		  <span v-else class="node-label">{{ node.label }}</span>
						  	   		</div>
						  	   	</template>
						  	   </el-tree>
						  	   <div>
						  	   	<el-divider />
						  	   	<el-button @click="expandServiceAllNodes" style='width: 120px; margin-left: 17px;'>全部展开</el-button>
						  	   	<el-button  @click="collapseServiceAllNodes" style='width: 120px;'>全部折叠</el-button>
						  	   </div>
						  	</el-aside>  
						  </el-card>
				        <el-main style='padding-top: 0px; padding-right: 0px;padding-left: 10px;'>
				  		  <div class="module">
							  <el-card style='margin-bottom: 10px;'>
							  	<el-form  :model="serviceModuleSearch" style=";" class='searchForm'>
							  		<el-row :gutter='20'>
							  			<el-col :span='6'>
							  				<el-form-item label="模块名称">
							  					<el-input v-model="serviceModuleSearch.name" placeholder="请输入模块名称" clearable prop="name"/>
							  				</el-form-item>
							  			</el-col>
							  			<el-col :span='6'>
							  				<el-form-item label="服务名称">
							  					<el-select v-model="serviceModuleSearch.service" placeholder="请选择所属服务" clearable>
							  						<el-option v-for="service_obj in service_list.results" :label='service_obj.name' :value="service_obj.id" />
							  					</el-select>
							  				</el-form-item>
							  			</el-col>
							  			<el-col :span='6'>
							  				<el-form-item label="创建人">
							  					<el-select v-model="serviceModuleSearch.create_by" placeholder="请选择创建人" clearable filterable>
							  						<el-option v-for="user_obj in user_list" :label='user_obj.username' :value="user_obj.id" />
							  					</el-select>
							  				</el-form-item>
							  			</el-col>
							  			<el-col :span='6'>
							  				<el-form-item label="更新人">
							  					<el-select v-model="serviceModuleSearch.update_by" placeholder="请选择更新人" clearable filterable>
							  						<el-option v-for="user_obj in user_list" :label='user_obj.username' :value="user_obj.id" />
							  					</el-select>
							  				</el-form-item>
							  			</el-col>
							  			<div style="margin-left: auto; margin-right: 20px; margin-bottom: 20px;">
							  				<el-button  @click="serviceReset">重置</el-button>
							  				<el-button type="primary" @click="serviceSearch">查询</el-button>
							  			</div>
							  		</el-row>
							  	</el-form>	  
							  </el-card>
				  		  
				  		    <el-dialog v-model="editDialogVisible" :title="title" width='600'>
				  		  	  <el-form :model="serviceModuleSave" label-position='top' label-width="70px" :disabled='serviceModuleView' :rules="serviceModuleRules" ref='serviceModuleRef'>
				  		  		<el-form-item label="模块名称" prop='name'>
				  		  			<el-input v-model="serviceModuleSave.name" autocomplete="off" placeholder="请输入模块名称"/>
				  		  		</el-form-item>
				  		  	  </el-form>
				  		  	  <template #footer>
				  		  		<span class="dialog-footer" v-if='!serviceModuleView'>
				  		  		  <el-button @click="editDialogVisible = false">取消</el-button>
				  		  		  <el-button v-if='permission.has_add_permission || permission.has_edit_permission' type="primary" @click="serviceSave">保存</el-button>
				  		  		</span>
				  		  	  </template>
				  		    </el-dialog>
							<el-card style='margin-bottom: 10px;'>
								<div style="background-color: white; padding-bottom: 10px;">
									 <div style="padding-top: 10px; padding-right: 25px; padding-bottom: 10px; background-color: white; display: flex; justify-content: flex-end;" class='btn_right'>
										<el-button v-if='permission.has_add_permission' @click="addServiceModule"  type='primary'>新增</el-button>
									 </div>
									 <el-table :max-height='550' :data="service_module_list.results" class='table'  :header-row-style="headerRowStyle" :show-overflow-tooltip='true'>
									 <el-table-column label="序号" width="70" type="index" align="center"/>
									 <el-table-column label="模块名称" prop="name" min-width="100" align="center"/>
									 <el-table-column label="服务名称" prop="service_name" min-width="100" align="center"/>
									 <el-table-column label="创建人" prop="create_by_name"  width="100" align="center"/>
									 <el-table-column label="更新人" prop="update_by_name"  width="100" align="center"/>
									 <el-table-column label="创建时间" prop="create_time" sortable width="180" align="center"/>
									 <el-table-column label="更新时间" prop="update_time" sortable width="180" align="center"/>
									 <el-table-column align="center" :width='calcMinWidth' label="操作">
										<template #default="scope">
										  <el-tooltip content="查看模块">
											<el-button type='success'  v-if="permission.has_read_permission" :icon="View"  style="width: 36px; height: 24px;" @click="viewServiceModule(scope.row)"></el-button>
										  </el-tooltip>
										  <el-tooltip content="编辑模块">
											<el-button type='warning' v-if="permission.has_edit_permission" :icon="EditPen"  style="width: 36px; height: 24px;" @click="editServiceModule(scope.row)"></el-button>
										  </el-tooltip>
										  <el-tooltip content="删除模块">
											<el-button type="danger" v-if="permission.has_delete_permission" :icon="Delete"  style="width: 36px; height: 24px;" @click="deleteServiceModule(scope.row.id)"></el-button>
										  </el-tooltip>
										</template>
									 </el-table-column>
									 </el-table>
									 <div style="margin: 10px;display: flex; justify-content: flex-end">
										<el-pagination
										  v-model:current-page="page_size_params.page"
										  v-model:page-size="page_size_params.size"
										  :page-sizes="[10, 20, 30, 50]"
										  :hide-on-single-page="false"
										  layout="total, sizes, prev, pager, next, jumper"
										  :total="service_module_list.count"
										  @size-change="handleServiceSizeChange"
										  @current-change="handleServiceCurrentChange"
										/>
									 </div>
								</div>
											  				  
							</el-card>
							 
				  		  </div>
				  	  </el-main>
				      </el-container>
				  </div>
			  </el-tab-pane>
			  <el-tab-pane label="产品模块" name="second" >
				  <div class="common-layout">
				      <el-container>
						  <el-card style='margin-bottom: 10px;'>
						  		<el-aside width="300px" style="height: 740px; background-color: white; margin-top: 10px; margin-left: 10px;">
								   <el-input v-model="filterText"  placeholder="请输入模块名称" style='width: 290px;'/>
								   <el-divider style='margin-top: 10px; margin-bottom: 10px;'/>
								   <el-tree 
								   ref="treeRef"
								   highlight-current
								   node-key='id'
								   :expand-on-click-node='false'
								   @current-change='moduleSelect'
								   :current-node-key='selectNode'
								   :filter-node-method="filterNode"
								   :data='moduleTree' 
								   :props="{label: 'name'}" 
								   style="height: 580px; overflow-y: auto">
								   	<template #default="{ node, data }">
								   		<div class="custom-tree-node">
								   		  <el-tooltip :content="node.label" v-if='node.label.length > 14'><span class="node-label">{{ node.label.slice(0, 14) }}...</span></el-tooltip>
								   		  <span v-else class="node-label">{{ node.label }}</span>
								   		</div>
								   	</template>
								   </el-tree>
								   <div>
								   	<el-divider />
								   	<el-button @click="expandAllNodes" style='width: 120px; margin-left: 17px;'>全部展开</el-button>
								   	<el-button  @click="collapseAllNodes" style='width: 120px;'>全部折叠</el-button>
								   </div>
						  		</el-aside>  
						  </el-card>
				       
				        <el-main style='padding-top: 0px; padding-right: 0px; padding-left: 10px;'>
				  		  <div class="module" style='padding-top: 0px; padding-right: 0px;'>
							  <el-card style='margin-bottom: 10px;'>
							  		<el-form  :model="moduleSearch"  class='searchForm' label-width="80px">
							  			<el-row :gutter='20'>
							  				<el-col :span='6'>
							  					<el-form-item label="模块名称">
							  						<el-input v-model="moduleSearch.name" placeholder="请输入模块名称" clearable prop="name"/>
							  					</el-form-item>
							  				</el-col>
							  				<el-col :span='6'>
							  					<el-form-item label="产品名称">
							  						<el-select v-model="moduleSearch.plant" placeholder="请选择所属产品" clearable>
							  							<el-option v-for="plant_obj in plant_list.results" :label='plant_obj.name' :value="plant_obj.id" />
							  						</el-select>
							  					</el-form-item>
							  				</el-col>
							  				<el-col :span='6'>
							  					<el-form-item label="创建人">
							  						<el-select v-model="moduleSearch.create_by" placeholder="请选择创建人" clearable filterable>
							  							<el-option v-for="user_obj in user_list" :label='user_obj.username' :value="user_obj.id" />
							  						</el-select>
							  					</el-form-item>
							  				</el-col>
							  				<el-col :span='6'>
							  					<el-form-item label="更新人">
							  						<el-select v-model="moduleSearch.update_by" placeholder="请选择更新人" clearable filterable>
							  							<el-option v-for="user_obj in user_list" :label='user_obj.username' :value="user_obj.id" />
							  						</el-select>
							  					</el-form-item>
							  				</el-col>
							  				<div style="margin-left: auto; margin-right: 20px; margin-bottom: 20px;">
							  					<el-button @click="reset">重置</el-button>
							  					<el-button type="primary" @click="search">查询</el-button>
							  				</div>
							  				
							  			</el-row>
							  		</el-form>  
							  </el-card>
				  		   
				  		    <el-dialog v-model="editDialogVisible" :title="title" width='600'>
				  		  	  <el-form :model="moduleSave" label-position='top' label-width="70px" :disabled='moduleView' :rules="moduleRules" ref='moduleRef'>
				  		  		<el-form-item label="模块名称" prop='name'>
				  		  			<el-input v-model="moduleSave.name" autocomplete="off" placeholder="请输入模块名称"/>
				  		  		</el-form-item>
				  		  	  </el-form>
				  		  	  <template #footer>
				  		  		<span class="dialog-footer" v-if='!moduleView'>
				  		  		  <el-button @click="editDialogVisible = false">取消</el-button>
				  		  		  <el-button v-if='permission.has_add_permission || permission.has_edit_permission' type="primary" @click="save">保存</el-button>
				  		  		</span>
				  		  	  </template>
				  		    </el-dialog>
							<el-card style='margin-bottom: 10px;'>
								<div style="background-color: white; padding-bottom: 10px;">
									<div style="padding-top: 10px; padding-right: 25px; padding-bottom: 10px; background-color: white; display: flex; justify-content: flex-end" class='btn_right'>
										<el-button v-if='permission.has_add_permission' @click="addModule"  type='primary'>新增</el-button>
									</div>
									<el-table :max-height='550' :data="module_list.results" class='table' :show-overflow-tooltip='true' :header-row-style="headerRowStyle">
									<el-table-column label="序号" width="70" type="index" align="center"/>
									<el-table-column label="模块名称" prop="name" min-width="100" align="center"/>
									<el-table-column label="产品名称" prop="plant_name" min-width="100" align="center"/>
									<el-table-column label="创建人" prop="create_by_name"  width="100" align="center"/>
									<el-table-column label="更新人" prop="update_by_name"  width="100" align="center"/>
									<el-table-column label="创建时间" prop="create_time" sortable width="180" align="center"/>
									<el-table-column label="更新时间" prop="update_time" sortable width="180" align="center"/>
									<el-table-column align="center" :width='calcMinWidth' label="操作">
										<template #default="scope">
										  <el-tooltip content="查看模块">
										  	<el-button type="success" v-if="permission.has_read_permission" :icon="View"  style="width: 36px; height: 24px;" @click="viewModule(scope.row)"></el-button>
										  </el-tooltip>
										  <el-tooltip content="编辑模块">
										  	<el-button type='warning' v-if="permission.has_edit_permission" :icon="EditPen"  style="width: 36px; height: 24px;" @click="editModule(scope.row)"></el-button>
										  </el-tooltip>
										  <el-tooltip content="删除模块">
										  	<el-button type="danger" v-if="permission.has_delete_permission" :icon="Delete"  style="width: 36px; height: 24px;" @click="deleteModule(scope.row.id)"></el-button>
										  </el-tooltip>
										</template>
									</el-table-column>
									</el-table>
									<div style="margin: 10px;display: flex; justify-content: flex-end">
										<el-pagination
										  v-model:current-page="page_size_params.page"
										  v-model:page-size="page_size_params.size"
										  :page-sizes="[10, 20, 30, 50]"
										  :hide-on-single-page="false"
										  layout="total, sizes, prev, pager, next, jumper"
										  :total="module_list.count"
										  @size-change="handleSizeChange"
										  @current-change="handleCurrentChange"
										/>
									</div>
								 </div>
							</el-card>
				  		  </div>
				  	  </el-main>
				      </el-container>
				  </div>
			  </el-tab-pane>
			  </el-tabs>
		</el-card>
		
	</div>
	
</template>

<script>
import {mapState, mapActions, mapGetters} from 'vuex'
import { ElMessage, ElMessageBox } from 'element-plus'
import { View, Delete, Edit, Plus, EditPen} from '@element-plus/icons-vue'

export default{
	watch: {
	  filterText(val) {
	    if (this.$refs.treeRef) {
	      this.$refs.treeRef.filter(val)
	    }
	  },
	  filterServiceText(val) {
	    if (this.$refs.treeServiceRef) {
	      this.$refs.treeServiceRef.filter(val)
	    }
	  }
	},
	computed:{
		...mapState(['pathPermission', 'projectInfo']),
		calcMinWidth() {
		  let visibleButtons = 0;
		  if (this.permission.has_read_permission) visibleButtons += 1;
		  if (this.permission.has_edit_permission) visibleButtons += 1;
		  if (this.permission.has_delete_permission) visibleButtons += 1;
		  return Math.max(10, visibleButtons * 55);
		}
	},
	data() {
		return {
			filterText: '',
			filterServiceText: '',
			moduleRules: {
				name: [{
					required: true,
					message: '模块名称不能为空',
					trigger: 'blur',
				}],
			},
			serviceModuleRules: {
				name: [{
					required: true,
					message: '模块名称不能为空',
					trigger: 'blur',
				}],
			},
			activeName: 'first',
			moduleView: false,
			serviceModuleView: false,
			moduleTree: [],
			serviceModuleTree: [],
			permission: {},
			moduleSearch:{
				name: '',
				project: '',
				create_by: '',
				update_by: '',
				module_list: [],
				id: '',
			},
			user_list: [],
			serviceModuleSearch:{
				name: '',
				project: '',
				create_by: '',
				update_by: '',
				module_list: [],
				id: '',
			},
			page_size_params: {
				page: 1,
				size: 10,
			},
			count: 1,
			title: '新增模块',
			isAdd: true,
			editDialogVisible: false,
			module_list: [],
			service_module_list: [],
			plant_list: [],
			service_list: [],
			ViewVisible: false,
			currentNode: {},
			serviceCurrentNode: {},
			moduleSave:{
				project: '',
				name: '',
				plant: '',
				parent: 0,
			},
			serviceModuleSave:{
				project: '',
				name: '',
				service: '',
				parent: 0,
			},
			role_names: [],
		}
	},
	setup() {
		return {
			Edit,
			Delete,
			Plus,
			View,
			EditPen,
		}
	},
	methods:{
		...mapActions(['getRolePermission']),
		handleCurrentChange(){
			this.getModules()
		},
		filterNode(value, data) {
		  if (!value) return true
		  return data?.name?.includes(value) || false
		},
		filterServiceNode(value, data) {
		  if (!value) return true
		  return data?.name?.includes(value) || false
		},
		expandAllNodes() {
		    const allNodes = this.$refs.treeRef.store._getAllNodes();
		        allNodes.forEach(node => {
		        node.expanded = true;
		    });
		},
		collapseAllNodes() {
		    const allNodes = this.$refs.treeRef.store._getAllNodes();
		            allNodes.forEach(node => {
		              node.expanded = false;
		            });
		},
		expandServiceAllNodes() {
		    const allNodes = this.$refs.treeServiceRef.store._getAllNodes();
		        allNodes.forEach(node => {
		        node.expanded = true;
		    });
		},
		collapseServiceAllNodes() {
		    const allNodes = this.$refs.treeServiceRef.store._getAllNodes();
				allNodes.forEach(node => {
				  node.expanded = false;
			});
		},
		handleServiceCurrentChange(){
			this.getServiceModules()
		},
		headerRowStyle() {
		    return {
		      'font-weight': 'bold',
		      'color': '#606266',
		      'background-color': '#f5f7fa' // 可选背景色
		    }
		},
		handleSizeChange(){
			this.getModules()
		},
		handleServiceSizeChange(){
			this.getServiceModules()
		},
		search(){
			this.getModules()
		},
		reset(){
			for(let key in this.moduleSearch){
				this.moduleSearch[key] = ''
			}
			this.moduleSearch.module_list = []
		},
		serviceSearch(){
			this.getServiceModules()
		},
		serviceReset(){
			for(let key in this.serviceModuleSearch){
				this.serviceModuleSearch[key] = ''
			}
			this.serviceModuleSearch.module_list = []
		},
		viewModule(row_data){
			this.isAdd = false
			this.moduleView = true
			this.title = '查看模块'
			this.getModule(row_data.id)
			this.editDialogVisible = true
			this.$refs.moduleRef.resetFields();
		},
		editModule(row_data){
			this.isAdd = false
			this.title = '编辑模块'
			this.moduleView = false
			this.getModule(row_data.id)
			this.editDialogVisible = true
			this.$refs.moduleRef.resetFields();
		},
		viewServiceModule(row_data){
			this.isAdd = false
			this.serviceModuleView = true
			this.title = '查看模块'
			this.getServiceModule(row_data.id)
			this.editDialogVisible = true
			this.$refs.serviceModuleRef.resetFields();
		},
		editServiceModule(row_data){
			this.isAdd = false
			this.title = '编辑模块'
			this.serviceModuleView = false
			this.getServiceModule(row_data.id)
			this.editDialogVisible = true
			this.$refs.serviceModuleRef.resetFields();
		},
		getAllIds(node) {
		  // 如果节点为空，返回空数组
		  if (!node) return [];
		  
		  // 初始化结果数组（包含当前节点ID）
		  const ids = [node.id];
		  
		  // 递归处理子节点
		  if (node.children && Array.isArray(node.children)) {
		    node.children.forEach(child => {
		      // 递归获取子节点的ID并合并到结果数组
		      ids.push(...this.getAllIds(child));
		    });
		  }
		  
		  return ids;
		},
		serviceChange({ node, checked, $event }){
			this.serviceCurrentNode = node
			this.serviceModuleSearch.module_list = this.getAllIds(node)
			this.getServiceModules()
		},
		moduleSelect(node, data, $event){
			this.moduleSearch.module_list = this.getAllIds(node)
			this.getModules(false)
		},
		moduleServiceSelect(node, data, $event){
			this.serviceModuleSearch.module_list = this.getAllIds(node)
			this.getServiceModules(false)
		},
		serviceCurrentChange(event){
			this.serviceCurrentNode = {...event.node}
		},
		addModule(){
			const node = this.$refs.treeRef.getCurrentNode()
			if (node === null){
				ElMessage({
				  type: 'error',
				  message: '请先选择左侧树节点',
				})
			}else{
				this.moduleSave = {}
				this.title = '新增模块'
				this.moduleView = false
				this.editDialogVisible = true
				this.isAdd = true
				this.$refs.moduleRef.resetFields();
			}
		},
		addServiceModule(){
			const node = this.$refs.treeServiceRef.getCurrentNode()
			if (node === null){
				ElMessage({
				  type: 'error',
				  message: '请先选择左侧树节点',
				})
			}else{
				this.serviceModuleSave = {}
				this.title = '新增模块'
				this.serviceModuleView = false
				this.editDialogVisible = true
				this.isAdd = true
				this.$refs.serviceModuleRef.resetFields();
			}
		},
		save(){
			if (this.isAdd){
				this.createModule()
			}else{
				this.updateModule()
			}
		},
		serviceSave(){
			if (this.isAdd){
				this.createServiceModule()
			}else{
				this.updateServiceModule()
			}
		},
		async createModule(){
			this.$refs['moduleRef'].validate(async (valid, fields)=>{
				if (valid){
					const node = this.$refs.treeRef.getCurrentNode()
					if (node.id < 0){
						this.moduleSave.plant = -node.id
						this.moduleSave.parent = null
					}else{
						this.moduleSave.plant = node.plant_id
						this.moduleSave.parent = node.id
					}
					this.moduleSave.project = this.projectInfo.id
					const response = await this.$api.createModule(this.moduleSave)
					if(response.status === 201){
						this.editDialogVisible = false
						this.getModules()
						this.getAllPlantModule()
						ElMessage({message: "保存成功", type: 'success'})
					}
				}
			})
		},
		async createServiceModule(){
			console.log(this.$refs.treeServiceRef.getCurrentNode())
			this.$refs['serviceModuleRef'].validate(async (valid, fields)=>{
				if (valid){
					const node = this.$refs.treeServiceRef.getCurrentNode()
					if (node.id < 0){
						this.serviceModuleSave.service = -node.id
						this.serviceModuleSave.parent = null
					}else{
						this.serviceModuleSave.service = node.service_id
						this.serviceModuleSave.parent = node.id
					}
					this.serviceModuleSave.project = this.projectInfo.id
					const response = await this.$api.createServiceModule(this.serviceModuleSave)
					if(response.status === 201){
						this.editDialogVisible = false
						this.getServiceModules()
						this.getAllServiceModule()
						ElMessage({message: "保存成功", type: 'success'})
					}
				}
			})
		},
		async updateModule(){
			this.$refs['moduleRef'].validate(async (valid, fields)=>{
				if (valid){
					this.moduleSave.project = this.projectInfo.id
					const response = await this.$api.updateModule(this.moduleSave.id, this.moduleSave)
					if(response.status === 200){
						this.editDialogVisible = false
						this.getModules()
						this.getAllPlantModule()
						ElMessage({message: "保存成功", type: 'success'})
					}
				}
			})
		},
		async updateServiceModule(){
			this.$refs['serviceModuleRef'].validate(async (valid, fields)=>{
				if (valid){
					this.serviceModuleSave.project = this.projectInfo.id
					const response = await this.$api.updateServiceModule(this.serviceModuleSave.id, this.serviceModuleSave)
					if(response.status === 200){
						this.editDialogVisible = false
						this.getServiceModules()
						this.getAllServiceModule()
						ElMessage({message: "保存成功", type: 'success'})
					}
				}
			})
		},
		async deleteModule(id){
			ElMessageBox.confirm(
			    '确定删除?',
			    '提示',
			    {
			      confirmButtonText: '确认',
			      cancelButtonText: '取消',
			      type: 'warning',
			    }
			  ).then(async() => {
				  const response = await this.$api.deleteModule(id)
				  if (response.status === 204){
					  this.getModules()
					  this.getPlantModuleTwo()
					  ElMessage({
					    type: 'success',
					    message: '删除成功',
					  })
				  }
				  
			    }).catch(() => {})
		},
		async deleteServiceModule(id){
			ElMessageBox.confirm(
			    '确定删除?',
			    '提示',
			    {
			      confirmButtonText: '确认',
			      cancelButtonText: '取消',
			      type: 'warning',
			    }
			  ).then(async() => {
				  const response = await this.$api.deleteServiceModule(id)
				  if (response.status === 204){
					  this.getServiceModules()
					  this.getServiceModuleTwo()
					  ElMessage({
					    type: 'success',
					    message: '删除成功',
					  })
				  }
				  
			    }).catch(() => {})
		},
		async getModule(id){
			const response = await this.$api.getModule(id)
			if (response.status === 200){
				this.moduleSave = {...response.data.result}
			}
		},
		async getServiceModule(id){
			const response = await this.$api.getServiceModule(id)
			if (response.status === 200){
				this.serviceModuleSave = {...response.data.result}
			}
		},
		async getPlants(){
			const response = await this.$api.getPlants({project: this.projectInfo.id})
			if (response.status === 200){
				this.plant_list = {...response.data}
			}
		},
		async getServices(){
			const response = await this.$api.getServices({project: this.projectInfo.id})
			if (response.status === 200){
				this.service_list = {...response.data}
			}
		},
		async getAllPlantModule(){
			const response = await this.$api.getAllPlantModule({project: this.projectInfo.id})
			if (response.status === 200){
				this.moduleTree = response.data.results
			}
		},
		async getAllServiceModule(){
			const response = await this.$api.getAllServiceModule({project: this.projectInfo.id})
			if (response.status === 200){
				this.serviceModuleTree = response.data.results
			}
		},
		async getModules(){
			this.moduleSearch.project = this.projectInfo.id
			this.moduleSave.project = this.projectInfo.id
			this.moduleSearch.id = this.moduleSearch.module_list.join(',')
			const response = await this.$api.getModules(Object.assign(this.moduleSearch, this.page_size_params))
			if (response.status === 200){
				this.module_list = {...response.data}
			}
		},
		async getServiceModules(){
			this.serviceModuleSearch.project = this.projectInfo.id
			this.serviceModuleSave.project = this.projectInfo.id
			this.serviceModuleSearch.id = this.serviceModuleSearch.module_list.join(',')
			const response = await this.$api.getServiceModules(Object.assign(this.serviceModuleSearch, this.page_size_params))
			if (response.status === 200){
				this.service_module_list = {...response.data}
			}
		},
	},
	created() {
		this.user_list =  JSON.parse(localStorage.getItem('user_list'))
		this.getRolePermission(this.pathPermission[this.$route.path]).then(res =>{
			this.permission = {...res.result}
		})
		this.getPlants()
		this.getServices()
		this.getModules()
		this.getServiceModules()
		this.getAllPlantModule()
		this.getAllServiceModule()
	}
}
</script>

<style scoped>
	::v-deep .el-tabs__content {
	    padding: 10px;
	}
	.module{
		width: 100%;
		display: flex;
		flex-direction: column;
		overflow: hidden;
	}
	.module .searchForm{
		background-color: white;
		padding: 15px 15px 0 15px;
		
	}
	.module .el-form--inline .el-form-item{
		margin-bottom: 10px;
	}
	.module .table{
		background-color: white;
		flex: 1;
	}
	
	.dialog .el-input{
		width: 300px;
	}
	.dialog .el-select{
		width: 300px;
	}
	.form .el-select{
		width: 300px;
	}
	.el-button{
		width: 70px;
	}
	.el-icon{
		margin-left: 10px;
	}
	::v-deep .el-tabs--border-card> .el-tabs__header{
		background-color: white;
	}
	::v-deep .el-card__body{
			padding: 0px;
	}
	
</style>
