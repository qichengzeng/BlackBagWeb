<template>
	<div class="env">
		<el-card style='margin-bottom: 10px;' v-if='activeName==="four"'>
			<el-form :model="appExecutorSearch" label-width="80px" class='searchForm' >
				<el-row :gutter="20">
					<el-col :span='6'>
						<el-form-item label="设备名称">
							<el-input v-model="appExecutorSearch.device_name" placeholder="请输入设备名称" clearable/>
						</el-form-item>
					</el-col>
					<el-col :span='6'>
						<el-form-item label="设备类型" >
							<el-select v-model="appExecutorSearch.platform_name" placeholder="请选择设备类型"  clearable>
								<el-option label='Android' value="1" />
								<el-option label='iOS' value="2" />
							</el-select>
						</el-form-item>
					</el-col>
					<el-col :span='6'>
						<el-form-item label="设备状态">
							<el-select v-model="appExecutorSearch.status" placeholder="请选择" clearable>
								<el-option label='启用' :value="1" />
								<el-option label='禁用' :value="2" />
							</el-select>
						</el-form-item>
					</el-col>
					<el-col :span='6'>
						<el-form-item label="创建人">
							<el-select v-model="appExecutorSearch.create_by" placeholder="请选择创建人" clearable filterable>
								<el-option v-for="user_obj in user_list" :label='user_obj.username' :value="user_obj.id" />
							</el-select>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row :gutter="20">
					<el-col :span='6'>
						<el-form-item label="更新人">
							<el-select v-model="appExecutorSearch.update_by" placeholder="请选择更新人" clearable filterable>
								<el-option v-for="user_obj in user_list" :label='user_obj.username' :value="user_obj.id" />
							</el-select>
						</el-form-item>
					</el-col>
					<div style="margin-left: auto; margin-right: 20px; margin-bottom: 20px;">
						<el-button  @click="resetAppExecutor">重置</el-button>
						<el-button type="primary" @click="searchAppExecutor">查询</el-button>
					</div>
				</el-row>
			</el-form>	  
		</el-card>
		<el-card style='margin-bottom: 10px;' v-if='activeName==="thrid"'>
			<el-form :model="webExecutorSearch" label-width="100px"  class='searchForm' >
				<el-row :gutter="20">
					<el-col :span='6'>
						<el-form-item label="执行机名称">
							<el-input v-model="webExecutorSearch.name" placeholder="请输入执行机名称" clearable/>
						</el-form-item>
					</el-col>
					<el-col :span='6'>
						<el-form-item label="执行机类型">
							<el-select v-model="webExecutorSearch.type" placeholder="请选择执行机类型"  clearable>
								<el-option label='StandAlone' value="1" />
								<el-option label='Hub' value="2" />
								<el-option label='Node' :value="3" />
							</el-select>
						</el-form-item>
					</el-col>
					<el-col :span='6'>
						<el-form-item label="执行机状态">
							<el-select v-model="webExecutorSearch.status" placeholder="请选择执行机状态" clearable>
								<el-option label='启用' :value="1" />
								<el-option label='禁用' :value="2" />
							</el-select>
						</el-form-item>
					</el-col>
					<el-col :span='6'>
						<el-form-item label="创建人">
							<el-select v-model="webExecutorSearch.create_by" placeholder="请选择创建人" clearable filterable>
								<el-option v-for="user_obj in user_list" :label='user_obj.username' :value="user_obj.id" />
							</el-select>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row :gutter="20">
					<el-col :span='6'>
						<el-form-item label="更新人">
							<el-select v-model="webExecutorSearch.update_by" placeholder="请选择更新人" clearable filterable>
								<el-option v-for="user_obj in user_list" :label='user_obj.username' :value="user_obj.id" />
							</el-select>
						</el-form-item>
					</el-col>
					<div style="margin-left: auto; margin-right: 20px; margin-bottom: 20px;">
						<el-button  @click="resetExecutor">重置</el-button>
						<el-button type="primary" @click="searchExecutor">查询</el-button>
					</div>
				</el-row>
			</el-form>	  
		</el-card>
		<el-card style='margin-bottom: 10px;' v-if='activeName==="second"'>
			<el-form  :model="paramsSearch" class='searchForm'  label-width="80px" >
				<el-row :gutter="20">
					<el-col :span='6'>
						<el-form-item label="环境名称">
							<el-select v-model="paramsSearch.env" placeholder="请选择环境名称" clearable>
								<el-option v-for="env_obj in env_list.results" :label='env_obj.name' :value="env_obj.id" />
							</el-select>
						</el-form-item>
					</el-col>
					<el-col :span='6'>
						<el-form-item label="变量名称">
							<el-input v-model="paramsSearch.name" placeholder="请输入变量名称" clearable/>
						</el-form-item>
					</el-col>
					<el-col :span='6'>
						<el-form-item label="变量备注">
							<el-input v-model="paramsSearch.remark" placeholder="请输入变量备注" clearable/>
						</el-form-item>
					</el-col>
					<el-col :span='6'>
						<el-form-item label="创建人">
							<el-select v-model="paramsSearch.create_by" placeholder="请选择创建人" clearable filterable>
								<el-option v-for="user_obj in user_list" :label='user_obj.username' :value="user_obj.id" />
							</el-select>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row :gutter="20">
					<el-col :span='6'>
						<el-form-item label="更新人">
							<el-select v-model="paramsSearch.update_by" placeholder="请选择更新人" clearable filterable>
								<el-option v-for="user_obj in user_list" :label='user_obj.username' :value="user_obj.id" />
							</el-select>
						</el-form-item>
					</el-col>
					<div style="margin-left: auto; margin-right: 20px; margin-bottom: 20px;">
						<el-button  @click="resetParams">重置</el-button>
						<el-button type="primary" @click="searchParams">查询</el-button>
					</div>
				</el-row>
			</el-form>	  
		</el-card>
		<el-card style='margin-bottom: 10px;' v-if='activeName==="first"'>
			<el-form  :model="envSearch"  class='searchForm' label-width="80px" >
				<el-row :gutter="20">
					<el-col :span='6'>
						<el-form-item label="环境名称">
							<el-input v-model="envSearch.name" placeholder="请输入环境名称" clearable/>
						</el-form-item>
					</el-col>
					<el-col :span='6'>
						<el-form-item label="创建人">
							<el-select v-model="envSearch.create_by" placeholder="请选择创建人" clearable filterable>
								<el-option v-for="user_obj in user_list" :label='user_obj.username' :value="user_obj.id" />
							</el-select>
						</el-form-item>
					</el-col>
					<el-col :span='6'>
						<el-form-item label="更新人">
							<el-select v-model="envSearch.update_by" placeholder="请选择更新人" clearable filterable>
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
	  <el-tabs
	    v-model="activeName"
	    type="border-card"
	    @tab-click="handleClick" >
	    <el-tab-pane label="环境列表" name="first" lazy>
	  	  <el-dialog v-model="editDialogVisible" :title="title" width="1000">
	  	  		  <el-form :model="envSave" label-position='top' :disabled='envView' :rules="envRules" ref='envRef' label-width="100px">
	  	  			<el-form-item label="环境名称" prop="name">
	  	  				<el-input v-model="envSave.name" autocomplete="off" placeholder="请输入环境名称"/>
	  	  			</el-form-item>
					<el-tabs v-model='active'>
						<el-tab-pane  lazy='true' name='setup' >
							<template #label>
								<span>前置脚本</span>
								<el-tooltip placement="left" effect="light">
								  <template #content>
										<ul>
											<li>单个运行测试用例时不会执行</li>
											<li>批量运行测试用例时会在所有用例执行前执行一次</li>
										</ul>
									</template>
									 <el-icon color='green' style="margin-top:0px; margin-left: 5px;"><InfoFilled /></el-icon>
								</el-tooltip>
							</template>
							<BodyEdit :bind_case_data='[]' v-model='envSave.setup' lang='python' :is_function='false' height="300px" ></BodyEdit>
						</el-tab-pane>
						<el-tab-pane  lazy='true'  name='teardown' >
							<template #label>
								<span>后置脚本</span>
								<el-tooltip placement="left" effect="light">
								  <template #content>
										<ul>
											<li>单个运行测试用例时不会执行</li>
											<li>批量运行测试用例时会在所有用例执行后执行一次</li>
										</ul>
									</template>
								     <el-icon color='green' style="margin-top:0px; margin-left: 5px;"><InfoFilled /></el-icon>
								</el-tooltip>
							</template>
							<BodyEdit :bind_case_data='[]' v-model='envSave.teardown' lang='python' :is_function='false' height="300px" ></BodyEdit>
						</el-tab-pane>
					</el-tabs>
	  	  		  </el-form>
	  	  		  <template #footer>
	  	  			<span class="dialog-footer" v-if='!envView'>
	  	  			  <el-button @click="editDialogVisible = false">取消</el-button>
	  	  			  <el-button v-if='permission.has_edit_permission || permission.has_add_permission' type="primary" @click="save">确认</el-button>
	  	  			</span>
	  	  		  </template>
	  	  </el-dialog>
		  <div style="background-color: white; padding-bottom: 10px;">
			  <div style="padding-top: 10px; padding-right: 5px; padding-bottom: 10px;  display: flex; justify-content: flex-end; margin-right: 20px;" >
			  		<el-button v-if='permission.has_add_permission' @click="addEnv"  type='primary'>新增</el-button>
			  </div>
			  <el-table :max-height='550' :data="env_list.results" class='table' :show-overflow-tooltip='true'  :header-row-style="headerRowStyle">
			  		<el-table-column label="序号" width="70" type="index" align="center"/>
			  		<el-table-column label="环境名称" prop="name" min-width="100" align="center"/>
			  		<el-table-column label="创建人" prop="create_by_name"  width="150" align="center"/>
			  		<el-table-column label="更新人" prop="update_by_name"  width="150" align="center"/>
			  		<el-table-column label="创建时间" prop="create_time" sortable width="200" align="center"/>
			  		<el-table-column label="更新时间" prop="update_time" sortable width="200" align="center"/>
			  		<el-table-column align="center" :width='calcMinWidth' label="操作">
			  			<template #default="scope">
			  					  <el-tooltip content="查看环境">
			  					  	 <el-button type='success' v-if="permission.has_read_permission" :icon="View" style="width: 36px; height: 24px;" @click="viewEnv(scope.row)"></el-button>
			  					  </el-tooltip>
			  					  <el-tooltip content="编辑环境">
			  						 <el-button type='warning' v-if="permission.has_edit_permission" :icon="EditPen" style="width: 36px; height: 24px;" @click="editEnv(scope.row)"></el-button>
			  					  </el-tooltip>
			  					  <el-tooltip content="删除环境">
			  					  	<el-button type="danger" v-if="permission.has_delete_permission" @click="deleteEnv(scope.row.id)" style="width: 36px; height: 24px;":icon="Delete"></el-button>
			  					  </el-tooltip>
			  			</template>
			  		</el-table-column>
			  </el-table>
			  <div style="margin: 20px; float: right; padding-top: 10px;">
			  	<el-pagination
			  	  v-model:current-page="page_size_params.page"
			  	  v-model:page-size="page_size_params.size"
			  	  :page-sizes="[10, 20, 30, 50]"
			  	  :hide-on-single-page="false"
			  	  layout="total, sizes, prev, pager, next, jumper"
			  	  :total="env_list.count"
			  	  @size-change="handleSizeChange"
			  	  @current-change="handleCurrentChange"
			  	/>
			  </div>
		  </div>
	    </el-tab-pane>
	    <el-tab-pane label="环境变量" name="second" lazy>
			<el-dialog v-model="editDialogVisible" :title="params_title" width="600" >
			  <el-form :model="paramsSave" label-position='top' :disabled='envUrlView' :rules="envVarRules" ref='envVarRef'>
				<el-form-item label="环境名称" prop='env'>
					<el-select v-model="paramsSave.env" placeholder="请选择环境" >
						<el-option v-for="env_obj in env_list.results" :label='env_obj.name' :value="env_obj.id" />
					</el-select>
				</el-form-item>
				<el-form-item label="变量名称" prop='name'>
					<el-input v-model="paramsSave.name" autocomplete="off" placeholder="请输入变量名称"/>
				</el-form-item>
				<el-form-item label="变量值" prop='value'>
					<el-input v-model="paramsSave.value" autocomplete="off" placeholder="请输入变量值"/>
				</el-form-item>
				<el-form-item label="备注" prop='remark'>
					<el-input v-model="paramsSave.remark" autocomplete="off"  :autosize="{ minRows: 2, maxRows: 4 }" type="textarea" placeholder="请输入备注说明"/>
				</el-form-item>
			  </el-form>
			  <template #footer>
				<span class="dialog-footer" v-if='!envUrlView'>
				  <el-button @click="editDialogVisible = false">取消</el-button>
				  <el-button v-if='permission.has_add_permission || permission.has_edit_permission' type="primary" @click="saveParams">确认</el-button>
				</span>
			  </template>
			</el-dialog>
			 <div style="background-color: white; padding-bottom: 10px;">
				 <div style="padding-top: 10px; padding-right: 5px; padding-bottom: 10px;  display: flex; justify-content: flex-end; margin-right: 20px;">
				 	<el-button v-if='permission.has_add_permission' @click="addParams"  type='primary'>新增</el-button>
				 </div>
				 <el-table :max-height='550' :data="params_list.results" class='table' :show-overflow-tooltip='true'  :header-row-style="headerRowStyle">
				 		<el-table-column label="序号" width="70" type="index" align="center"/>
				 		<el-table-column label="所属环境" prop="env_name" width="150" align="center"/>
				 		<el-table-column label="变量名称" prop="name" width="150" align="center"/>
				 		<el-table-column label="变量值" prop="value" width="150" align="center"/>
				 		<el-table-column label="变量备注" prop="remark" min-width="150" align="center"/>
				 		<el-table-column label="创建人" prop="create_by_name"  width="150" align="center"/>
				 		<el-table-column label="更新人" prop="update_by_name"  width="150" align="center"/>
				 		<el-table-column label="创建时间" prop="create_time" sortable width="200" align="center"/>
				 		<el-table-column label="更新时间" prop="update_time" sortable width="200" align="center"/>
				 		<el-table-column align="center" :width='calcMinWidth' label="操作">
				 			<template #default="scope">
				 			 <el-tooltip content="查看环境变量">
				 			 	<el-button type='success' v-if="permission.has_read_permission" :icon="View"  style="width: 36px; height: 24px;" @click="viewParams(scope.row)"></el-button>
				 			 </el-tooltip>
				 			 <el-tooltip content="编辑环境变量">
				 				 <el-button type='warning' v-if="permission.has_edit_permission" :icon="EditPen"  style="width: 36px; height: 24px;" @click="editParams(scope.row)"></el-button>
				 			 </el-tooltip>
				 			 <el-tooltip content="删除环境变量">
				 			 	<el-button type="danger" v-if="permission.has_delete_permission" :icon="Delete"  style="width: 36px; height: 24px;" @click="deleteParams(scope.row.id)"></el-button>
				 			 </el-tooltip>
				 			</template>
				 		</el-table-column>
				 </el-table>
				 <div style="margin: 10px; float: right; padding-top: 10px;">
				 	<el-pagination
				 	  v-model:current-page="page_size_params.page"
				 	  v-model:page-size="page_size_params.size"
				 	  :page-sizes="[10, 20, 30, 50]"
				 	  :small="small"
				 	  :disabled="disabled"
				 	  :background="background"
				 	  :hide-on-single-page="false"
				 	  layout="total, sizes, prev, pager, next, jumper"
				 	  :total="params_list.count"
				 	  @size-change="handleSizeParamsChange"
				 	  @current-change="handleCurrentParamsChange"
				 	/>
				 </div>
			 </div>
			
	    </el-tab-pane>
		<el-tab-pane label="Web执行机" name="thrid" lazy>
			<el-dialog v-model="editExecutorVisible" :title="executorTitle" width="600" >
			  <el-form :model="executorSave" label-position='top' :disabled='webExecuteView' :rules="webRules" ref='webRef'>
				<el-form-item label="执行机类型" prop='type'>
					<el-select v-model="executorSave.type" placeholder="请选择执行机类型">
						<el-option label='StandAlone' :value="1" />
						<el-option label='Hub' :value="2" />
						<el-option label='Node' :value="3" />
					</el-select>
				</el-form-item>
				<el-form-item label="状态" prop='status'>
					<el-select v-model="executorSave.status" placeholder="请选择">
						<el-option label='启用' :value="1" />
						<el-option label='禁用' :value="2" />
					</el-select>
				</el-form-item>
				<el-form-item label="执行机名称" prop='name'>
					<el-input v-model="executorSave.name" autocomplete="off" placeholder="请输入执行机名称"/>
				</el-form-item>
				<el-form-item label="执行机地址" prop='url'>
					<el-input v-model="executorSave.url" autocomplete="off" placeholder="请输入执行机地址"/>
				</el-form-item>
				<el-form-item label="执行机VNC地址" prop='vnc_url'>
					<el-input v-model="executorSave.vnc_url" autocomplete="off" placeholder="请输入执行机VNC地址"/>
				</el-form-item>
			  </el-form>
			  <template #footer>
				<span class="dialog-footer" v-if='!webExecuteView'>
				  <el-button @click="editExecutorVisible = false">取消</el-button>
				  <el-button v-if='permission.has_add_permission || permission.has_edit_permission' type="primary" @click="saveExecutor">保存</el-button>
				</span>
			  </template>
			</el-dialog>
			 <div style="background-color: white; padding-bottom: 10px;">
				 <div style="padding-top: 10px; padding-right: 5px; padding-bottom: 10px;  display: flex; justify-content: flex-end; margin-right: 20px;">
				 	<el-button v-if='permission.has_add_permission' @click="addExecutor"  type='primary'>新增</el-button>
				 </div>
				 <el-table :max-height='550' :data="web_executor_list.results" class='table' :show-overflow-tooltip='true' :header-row-style="headerRowStyle">
				 		<el-table-column label="序号" width="70" type="index" align="center"/>
				 		<el-table-column label="执行机名称" prop="name" width="200" align="center"/>
				 		<el-table-column label="执行机类型" prop="type" width="150" align="center">
				 			<template #default="scope">
				 				<el-text v-if="scope.row.type === 1" type="success">StandAlone</el-text>
				 				<el-text v-if="scope.row.type === 2" type="primary">Hub</el-text>
				 				<el-text v-if="scope.row.type === 3" type="primary">Node</el-text>
				 			</template>
				 		</el-table-column>
				 		<el-table-column label="执行机地址" prop="url" min-width="100" align="center">
				 			<template #default="scope">
				 				<el-link  :href='scope.row.url' target='_blank'>{{ scope.row.url }}</el-link>
				 			</template>
				 		</el-table-column>
				 		<el-table-column label="执行机VNC地址" prop="url" min-width="100" align="center">
				 			<template #default="scope">
				 				<el-link  :href='scope.row.vnc_url' target='_blank'>{{ scope.row.vnc_url }}</el-link>
				 			</template>
				 		</el-table-column>
				 		<el-table-column label="状态" prop="status_name" width="60" align="center"></el-table-column>
				 		<el-table-column label="创建人" prop="create_by_name"  width="100" align="center"/>
				 		<el-table-column label="更新人" prop="update_by_name"  width="100" align="center"/>
				 		<el-table-column label="创建时间" prop="create_time" sortable width="180" align="center"/>
				 		<el-table-column label="更新时间" prop="update_time" sortable width="180" align="center"/>
				 		<el-table-column align="center" :width='calcMinWidth' label="操作">
				 			<template #default="scope">
				 			  <el-tooltip content="查看执行机">
				 			  	<el-button type='success' v-if="permission.has_read_permission" :icon="View"  style="width: 36px; height: 24px;" @click="viewExecutor(scope.row)"></el-button>
				 			  </el-tooltip>
				 			  <el-tooltip content="编辑执行机">
				 			  	<el-button type='warning' v-if="permission.has_edit_permission" :icon="EditPen"  style="width: 36px; height: 24px;" @click="editExecutor(scope.row)"></el-button>
				 			  </el-tooltip>
				 			  <el-tooltip content="删除执行机">
				 			  	<el-button type="danger" v-if="permission.has_delete_permission" :icon="Delete"  style="width: 36px; height: 24px;" @click="deleteWebExecutor(scope.row.id)"></el-button>
				 			  </el-tooltip>
				 			</template>
				 		</el-table-column>
				 </el-table>
				 <div style="margin: 10px; float: right; padding-top: 10px;">
				 	<el-pagination
				 	  v-model:current-page="page_size_params.page"
				 	  v-model:page-size="page_size_params.size"
				 	  :page-sizes="[10, 20, 30, 50]"
				 	  :small="small"
				 	  :disabled="disabled"
				 	  :background="background"
				 	  :hide-on-single-page="false"
				 	  layout="total, sizes, prev, pager, next, jumper"
				 	  :total="web_executor_list.count"
				 	  @size-change="handleSizeWebChange"
				 	  @current-change="handleCurrentWebChange"
				 	/>
				 </div>
			 </div>
			
		</el-tab-pane>
		<el-tab-pane label="App执行机" name="four" lazy>
			<el-dialog v-model="editAppExecutorVisible" :title="appExecutorTitle" width="600" >
			  <el-form :model="appExecutorSave" label-position='top' :disabled='appExecuteView' :rules="appRules" ref='appRef'>
				<el-form-item label="设备类型" prop="platform_name" >
					<el-select v-model="appExecutorSave.platform_name" placeholder="请选择设备类型">
						<el-option label='Android' :value="1" />
						<el-option label='iOS' :value="2" />
					</el-select>
				</el-form-item>
				<el-form-item label="状态" prop="status">
					<el-select v-model="appExecutorSave.status" placeholder="请选择">
						<el-option label='启用' :value="1" />
						<el-option label='禁用' :value="2" />
					</el-select>
				</el-form-item>
				<el-form-item label="设备名称" prop="device_name">
					<el-input v-model="appExecutorSave.device_name" autocomplete="off" placeholder="请输入设备名称(通过adb devices命令查看,比如:996a611f)"/>
				</el-form-item>
				<el-form-item label="设备描述" prop="device_desc">
					<el-input v-model="appExecutorSave.device_desc" autocomplete="off" :autosize="{ minRows: 2, maxRows: 4 }" type="textarea" placeholder="请输入设备描述"/>
				</el-form-item>
				<el-form-item label="设备版本号" prop="platform_version">
					<el-input v-model="appExecutorSave.platform_version" autocomplete="off" placeholder="请输入设备系统版本号(比如:15)"/>
				</el-form-item>
				<el-form-item label="所属Hub地址" prop="hub_url">
					<el-input v-model="appExecutorSave.hub_url" autocomplete="off" placeholder="请输入所属Hub地址"/>
				</el-form-item>
				<el-form-item label="所属Node" prop="node_url">
					<el-input v-model="appExecutorSave.node_url" autocomplete="off" placeholder="请输入所属Node地址"/>
				</el-form-item>
			  </el-form>
			  <template #footer>
				<span class="dialog-footer" v-if='!appExecuteView'>
				  <el-button @click="editAppExecutorVisible = false">取消</el-button>
				  <el-button v-if='permission.has_add_permission || permission.has_edit_permission' type="primary" @click="saveAppExecutor">保存</el-button>
				</span>
			  </template>
			</el-dialog>
			<div style="background-color: white; padding-bottom: 10px;">
				<div style="padding-top: 10px; padding-right: 5px; padding-bottom: 10px;  display: flex; justify-content: flex-end; margin-right: 20px;">
					<el-button v-if='permission.has_add_permission' @click="addAppExecutor"  type='primary'>新增</el-button>
				</div>
				<el-table :max-height='550' :data="app_executor_list.results" class='table' :show-overflow-tooltip='true'  :header-row-style="headerRowStyle">
						<el-table-column label="序号" width="70" type="index" align="center"/>
						<el-table-column label="设备名称" prop="device_name" width="150" align="center"/>
						<el-table-column label="设备类型" prop="platform_name" width="100" align="center">
							<template #default="scope">
								<el-text v-if="scope.row.platform_name === 1" type="success">Android</el-text>
								<el-text v-if="scope.row.platform_name === 2" type="primary">iOS</el-text>
							</template>
						</el-table-column>
						<el-table-column label="设备版本号" prop="platform_version" width="100" align="center"/>
						<el-table-column label="Hub地址" prop="hub_url" min-width="100" align="center">
							<template #default="scope">
								<el-link  :href='scope.row.hub_url' target='_blank'>{{ scope.row.hub_url }}</el-link>
							</template>
						</el-table-column>
						<el-table-column label="Node地址" prop="node_url" min-width="100" align="center">
							<template #default="scope">
								<el-link  :href='scope.row.node_url' target='_blank'>{{ scope.row.node_url }}</el-link>
							</template>
						</el-table-column>
						<el-table-column label="状态" prop="status_name" width="70" align="center">
						</el-table-column>
						<el-table-column label="创建人" prop="create_by_name"  width="100" align="center"/>
						<el-table-column label="更新人" prop="update_by_name"  width="100" align="center"/>
						<el-table-column label="创建时间" prop="create_time" sortable width="180" align="center"/>
						<el-table-column label="更新时间" prop="update_time" sortable width="180" align="center"/>
						<el-table-column align="center" :width='calcMinWidth' label="操作">
							<template #default="scope">
							  <el-tooltip content="查看设备">
							  	<el-button type='success' v-if="permission.has_read_permission" :icon="View"  style="width: 36px; height: 24px;" @click="viewAppExecutor(scope.row)"></el-button>
							  </el-tooltip>
							  <el-tooltip content="编辑设备">
							  	<el-button type='warning' v-if="permission.has_read_permission" :icon="EditPen"  style="width: 36px; height: 24px;" @click="editAppExecutor(scope.row)"></el-button>
							  </el-tooltip>
							  <el-tooltip content="删除设备">
							  	<el-button type="danger" v-if="permission.has_read_permission" :icon="Delete"  style="width: 36px; height: 24px;" @click="deleteAppExecutor(scope.row.id)"></el-button>
							  </el-tooltip>
							</template>
						</el-table-column>
				</el-table>
				<div style="margin: 10px; float: right; padding-top: 10px;">
					<el-pagination
					  v-model:current-page="page_size_params.page"
					  v-model:page-size="page_size_params.size"
					  :page-sizes="[10, 20, 30, 50]"
					  :small="small"
					  :disabled="disabled"
					  :background="background"
					  :hide-on-single-page="false"
					  layout="total, sizes, prev, pager, next, jumper"
					  :total="app_executor_list.count"
					  @size-change="handleSizeAppChange"
					  @current-change="handleCurrentAppChange"
					/>
				</div>
			</div>
		</el-tab-pane>
	  </el-tabs>
	</div>
</template>

<script>
import {mapState, mapActions, mapGetters} from 'vuex'
import { ElMessage, ElMessageBox } from 'element-plus'
import BodyEdit from '../../components/BodyEdit.vue'
import { View, Delete, Edit, Plus, EditPen} from '@element-plus/icons-vue'

export default{
	computed:{
		...mapState(['pathPermission', 'projectInfo', 'env_id', 'env_name', 'user_id']),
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
			userColor: {},
			envRules: {
				name: [{
					required: true,
					message: '环境名称不能为空',
					trigger: 'blur',
				}],
			},
			envVarRules: {
				name: [{
					required: true,
					message: '变量名称不能为空',
					trigger: 'blur',
				}],
				env: [{
					required: true,
					message: '请选择所属环境',
					trigger: 'change',
				}],
				value: [{
					required: true,
					message: '变量值不能为空',
					trigger: 'blur',
				}],
				remark: [{
					required: true,
					message: '备注不能为空',
					trigger: 'blur',
				}],
			},
			webRules: {
				name: [{
					required: true,
					message: '执行机名称不能为空',
					trigger: 'blur',
				}],
				status: [{
					required: true,
					message: '请选择执行机状态',
					trigger: 'change',
				}],
				type: [{
					required: true,
					message: '请选择执行机类型',
					trigger: 'change',
				}],
				url: [{
					required: true,
					message: '执行机地址不能为空',
					trigger: 'blur',
				}],
				vnc_url: [{
					required: true,
					message: '执行机VNC地址不能为空',
					trigger: 'blur',
				}],
			},
			envView: false,
			envUrlView: false,
			webExecuteView: false,
			appExecuteView: false,
			active: 'setup',
			activeName: 'first',
			permission: {},
			user_list: [],
			envSearch:{
				name: '',
				project: '',
				create_by: '',
				update_by: '',
			},
			paramsSearch:{
				env: '',
				name: '',
				remark: '',
				project: '',
				create_by: '',
				update_by: '',
			},
			page_size_params: {
				page: 1,
				size: 10,
			},
			count: 1,
			env_name: '',
			title: '新增环境',
			params_title: '新增环境变量',
			isAdd: true,
			default_env_id: '',
			editDialogVisible: false,
			env_list: [],
			params_list: [],
			ViewVisible: false,
			editExecutorVisible: false,
			editAppExecutorVisible: false,
			envSave:{
				project: '',
				name: '',
				setup: '',
				teardown: '',
			},
			paramsSave:{
				project: '',
				name: '',
				env: '',
				value: '',
				remark: ''
			},
			webExecutorSearch:{
				name: '',
				type: '',
				project: '',
				status: 1,
				create_by: '',
				update_by: '',
			},
			appExecutorSearch:{
				device_name: '',
				type: '',
				project: '',
				status: 1,
				create_by: '',
				update_by: '',
			},
			executorSave:{
				project: '',
				name: '',
				url: '',
				type: '',
				vnc_url: '',
				status: 1
			},
			appExecutorSave:{
				project: '',
				device_name: '',
				hub_url: '',
				platform_name: '',
				platform_version: '',
				node_url: '',
				vnc_url: '',
				status: 1
			},
			appRules: {
				device_name: [{
					required: true,
					message: '设备名称不能为空',
					trigger: 'blur',
				}],
				device_desc: [{
					required: true,
					message: '设备描述不能为空',
					trigger: 'blur',
				}],
				hub_url: [{
					required: true,
					message: 'Hub地址不能为空',
					trigger: 'blur',
				}],
				platform_name: [{
					required: true,
					message: '请选择设备类型',
					trigger: 'change',
				}],
				platform_version: [{
					required: true,
					message: '设备版本号不能为空',
					trigger: 'blur',
				}],
				node_url: [{
					required: true,
					message: 'Node地址不能为空',
					trigger: 'blur',
				}],
				status: [{
					required: true,
					message: '请选择设备状态',
					trigger: 'change',
				}],
			},
			executorTitle: '',
			appExecutorTitle: '',
			web_executor_list: [],
			app_executor_list: [],
			role_names: [],
		}
	},
	components: {
		BodyEdit,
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
		...mapActions(['getRolePermission', 'getEnvName']),
		handleCurrentChange(){
			this.getEnvs()
		},
		handleCurrentParamsChange(){
			this.getPars()
		},
		handleCurrentWebChange(){
			this.getWebExecutors()
		},
		handleCurrentAppChange(){
			this.getAppExecutors()
		},
		headerRowStyle() {
		    return {
		      'font-weight': 'bold',
		      'color': '#606266',
		      'background-color': '#f5f7fa' // 可选背景色
		    }
		},
		handleSizeChange(){
			this.getEnvs()
		},
		handleSizeParamsChange(){
			this.getPars()
		},
		handleSizeWebChange(){
			this.getWebExecutors()
		},
		handleSizeAppChange(){
			this.getAppExecutors()
		},
		changeEnv(value){
			this.paramsSearch.env = value
			this.getPars()
		},
		search(){
			this.getEnvs()
		},
		searchParams(){
			this.getPars()
		},
		searchExecutor(){
			this.getWebExecutors()
		},
		searchAppExecutor(){
			this.getAppExecutors()
		},
		reset(){
			for(let key in this.envSearch){
				this.envSearch[key] = ''
			}
		},
		resetParams(){
			for(let key in this.paramsSearch){
				this.paramsSearch[key] = ''
				
			}
		},
		resetExecutor(){
			for(let key in this.webExecutorSearch){
				if (key != 'env'){
					this.webExecutorSearch[key] = ''
				}
			}
		},
		resetAppExecutor(){
			for(let key in this.appExecutorSearch){
				if (key != 'env'){
					this.appExecutorSearch[key] = ''
				}
			}
		},
		editEnv(row_data){
			this.isAdd = false
			this.title = '编辑环境'
			this.envView = false
			this.envSave = row_data
			this.editDialogVisible = true
			this.$refs.envRef.clearValidate();
		},
		addEnv(){
			this.title = '新增环境'
			this.envView = false
			this.envSave = {}
			this.editDialogVisible = true
			this.isAdd = true
			this.$refs.envRef.resetFields();
		},
		viewEnv(row_data){
			this.isAdd = false
			this.title = '查看环境'
			this.envView = true
			this.envSave = row_data
			this.editDialogVisible = true
		},
		addParams(){
			this.isAdd = true
			this.params_title = '新增环境变量'
			this.envUrlView = false
			this.editDialogVisible = true
			this.paramsSave = {}
			this.isAdd = true
			this.$refs.envVarRef.resetFields();
		},
		editParams(row_data){
			this.isAdd = false
			this.params_title = '编辑环境变量'
			this.envUrlView = false
			this.paramsSave = {...row_data}
			this.editDialogVisible = true
			this.$refs.envVarRef.clearValidate();
		},
		viewParams(row_data){
			this.isAdd = false
			this.params_title = '查看环境变量'
			this.envUrlView = true
			this.paramsSave = {...row_data}
			this.editDialogVisible = true
		},
		viewExecutor(row_data){
			this.isAdd = false
			this.webExecuteView = true
			this.executorTitle = '查看执行机'
			this.executorSave = {...row_data}
			this.editExecutorVisible = true
		},
		editExecutor(row_data){
			this.isAdd = false
			this.webExecuteView = false
			this.executorTitle = '编辑执行机'
			this.executorSave = {...row_data}
			this.editExecutorVisible = true
			this.$refs.webRef.clearValidate();
		},
		editAppExecutor(row_data){
			this.isAdd = false
			this.appExecuteView = false
			this.appExecutorTitle = '编辑设备'
			this.appExecutorSave = {...row_data}
			this.editAppExecutorVisible = true
			this.$refs.appRef.clearValidate();
		},
		viewAppExecutor(row_data){
			this.isAdd = false
			this.appExecuteView = true
			this.appExecutorTitle = '查看设备'
			this.appExecutorSave = {...row_data}
			this.editAppExecutorVisible = true
		},
		addExecutor(){
			this.editExecutorVisible = true
			this.webExecuteView = false
			this.executorSave = {}
			this.isAdd = true
			this.executorTitle = '新增执行机'
			this.$refs.webRef.resetFields();
		},
		addAppExecutor(){
			this.editAppExecutorVisible = true
			this.appExecutorSave = {}
			this.appExecuteView = false
			this.isAdd = true
			this.appExecutorTitle = '新增设备'
			this.$refs.appRef.resetFields();
		},
		save(){
			if (this.isAdd){
				this.createEnv()
			}else{
				this.updateEnv()
			}
		},
		saveParams(){
			if (this.isAdd){
				this.createPar()
			}else{
				this.updatePar()
			}
		},
		saveExecutor(){
			if (this.isAdd){
				this.createWebExecutor()
			}else{
				this.updateWebExecutor()
			}
		},
		saveAppExecutor(){
			if (this.isAdd){
				this.createAppExecutor()
			}else{
				this.updateAppExecutor()
			}
		},
		async createEnv(){
			this.$refs['envRef'].validate(async (valid, fields)=>{
				if(valid){
					this.envSave.project = this.projectInfo.id
					const response = await this.$api.createEnv(this.envSave)
					if(response.status === 201){
						this.editDialogVisible = false
						this.getEnvs()
						ElMessage({message: "保存成功", type: 'success'})
					}
				}
			})
		},
		async createPar(){
			this.$refs['envVarRef'].validate(async (valid, fields)=>{
				if(valid){
					this.paramsSave.project = this.projectInfo.id
					const response = await this.$api.createPar(this.paramsSave)
					if(response.status === 201){
						this.editDialogVisible = false
						this.getPars()
						ElMessage({message: "保存成功", type: 'success'})
					}	
				}
			})
		},
		async createWebExecutor(){
			this.$refs['webRef'].validate(async (valid, fields)=>{
				if(valid){
					this.executorSave.project = this.projectInfo.id
					const response = await this.$api.createWebExecutor(this.executorSave)
					if(response.status === 201){
						this.editExecutorVisible = false
						this.getWebExecutors()
						ElMessage({message: "保存成功", type: 'success'})
					}
				}
			})
		},
		async createAppExecutor(){
			this.$refs['appRef'].validate(async (valid, fields)=>{
				if(valid){
					this.appExecutorSave.project = this.projectInfo.id
					const response = await this.$api.createAppExecutor(this.appExecutorSave)
					if(response.status === 201){
						this.editAppExecutorVisible = false
						this.getAppExecutors()
						ElMessage({message: "保存成功", type: 'success'})
					}
				}
			})
		},
		async updateEnv(){
			this.$refs['envRef'].validate(async (valid, fields)=>{
				if(valid){
					this.envSave.project = this.projectInfo.id
					const response = await this.$api.updateEnv(this.envSave.id, this.envSave)
					if(response.status === 200){
						this.editDialogVisible = false
						this.getEnvs()
						ElMessage({message: "保存成功", type: 'success'})
					}
				}else{
					return false
				}
			})
		},
		async updatePar(){
			this.$refs['envVarRef'].validate(async (valid, fields)=>{
				if(valid){
					this.paramsSave.project = this.projectInfo.id
					const response = await this.$api.updatePar(this.paramsSave.id, this.paramsSave)
					if(response.status === 200){
						this.editDialogVisible = false
						this.getPars()
						ElMessage({message: "保存成功", type: 'success'})
					}
				}
			})
		},
		async updateWebExecutor(){
			this.$refs['webRef'].validate(async (valid, fields)=>{
				if(valid){
					this.executorSave.project = this.projectInfo.id
					const response = await this.$api.updateWebExecutor(this.executorSave.id, this.executorSave)
					if(response.status === 200){
						this.editExecutorVisible = false
						this.getWebExecutors()
						ElMessage({message: "保存成功", type: 'success'})
					}
				}
			})
		},
		async updateAppExecutor(){
			this.$refs['appRef'].validate(async (valid, fields)=>{
				if(valid){
					this.appExecutorSave.project = this.projectInfo.id
					const response = await this.$api.updateAppExecutor(this.appExecutorSave.id, this.appExecutorSave)
					if(response.status === 200){
						this.editAppExecutorVisible = false
						this.getAppExecutors()
						ElMessage({message: "保存成功", type: 'success'})
					}
				}
			})
			
		},
		async deleteEnv(id){
			ElMessageBox.confirm(
			    '确定删除?',
			    '提示',
			    {
			      confirmButtonText: '确认',
			      cancelButtonText: '取消',
			      type: 'warning',
			    }
			  ).then(async() => {
				  const response = await this.$api.deleteEnv(id)
				  if (response.status === 204){
					 this.getEnvs()
					  ElMessage({
					    type: 'success',
					    message: '删除成功',
					  })
				  }
				  
			    }).catch(() => {})
		},
		async deleteParams(id){
			ElMessageBox.confirm(
			    '确定删除?',
			    '提示',
			    {
			      confirmButtonText: '确认',
			      cancelButtonText: '取消',
			      type: 'warning',
			    }
			  ).then(async() => {
				  const response = await this.$api.deletePar(id)
				  if (response.status === 204){
					 this.getPars()
					  ElMessage({
					    type: 'success',
					    message: '删除成功',
					  })
				  }
				  
			    }).catch(() => {})
		},
		async deleteWebExecutor(id){
			ElMessageBox.confirm(
			    '确定删除?',
			    '提示',
			    {
			      confirmButtonText: '确认',
			      cancelButtonText: '取消',
			      type: 'warning',
			    }
			  ).then(async() => {
				  const response = await this.$api.deleteWebExecutor(id)
				  if (response.status === 204){
					 this.getWebExecutors()
					  ElMessage({
					    type: 'success',
					    message: '删除成功',
					  })
				  }
				  
			    }).catch(() => {})
		},
		async deleteAppExecutor(id){
			ElMessageBox.confirm(
			    '确定删除?',
			    '提示',
			    {
			      confirmButtonText: '确认',
			      cancelButtonText: '取消',
			      type: 'warning',
			    }
			  ).then(async() => {
				  const response = await this.$api.deleteAppExecutor(id)
				  if (response.status === 204){
					 this.getAppExecutors()
					  ElMessage({
					    type: 'success',
					    message: '删除成功',
					  })
				  }
				  
			    }).catch(() => {})
		},
		async getEnvs(){
			this.envSearch.project = this.projectInfo.id
			this.envSave.project = this.projectInfo.id
			const response = await this.$api.getEnvs(Object.assign(this.envSearch, this.page_size_params))
			if (response.status === 200){
				this.env_list = {...response.data}
			}
		},
		async getPars(){
			this.paramsSearch.project = this.projectInfo.id
			this.paramsSave.project = this.projectInfo.id
			const response = await this.$api.getPars(Object.assign(this.paramsSearch, this.page_size_params))
			if (response.status === 200){
				this.params_list = {...response.data}
			}
		},
		async getWebExecutors(){
			// this.webExecutorSearch.project = this.projectInfo.id
			const response = await this.$api.getWebExecutors(Object.assign(this.webExecutorSearch, this.page_size_params))
			if (response.status === 200){
				this.web_executor_list = {...response.data}
			}
		},
		async getAppExecutors(){
			// this.appExecutorSearch.project = this.projectInfo.id
			const response = await this.$api.getAppExecutors(Object.assign(this.appExecutorSearch, this.page_size_params))
			if (response.status === 200){
				this.app_executor_list = {...response.data}
			}
		},
		async getRoles(params){
			const response = await this.$api.getRoles(params)
			if (response.status === 200){
				this.role_names = response.data.results
			}
		},
		async get_color_setting(){
			const response = await this.$api.get_color_setting({id: this.user_id})
			if(response.status === 200){
				this.userColor = {...response.data.result}
				
			}
		},
	},
	created() {
		this.user_list =  JSON.parse(localStorage.getItem('user_list'))
		this.getRolePermission(this.pathPermission[this.$route.path]).then(res =>{
			this.permission = {...res.result}
		})
		this.getEnvs()
		this.getPars()
		this.getWebExecutors()
		this.getAppExecutors()
		this.get_color_setting()
	}
}
</script>

<style scoped>
	.env{
		width: 100%;
		display: flex;
		flex-direction: column;
		overflow: hidden;
	}
	.env .searchForm{
		background-color: white;
		padding: 15px 15px 0 15px;
	}
	.env .el-form--inline .el-form-item{
		margin-bottom: 15px;
	}
	.table{
		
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
