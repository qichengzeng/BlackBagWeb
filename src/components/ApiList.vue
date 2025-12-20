<template>
	<el-dialog v-model="apiExportVisible" title="导入接口文档" width="800" draggable>
	    <el-form :model="apiExportSet" label-position='top' :rules="exportRules" ref='exportRef'>
			<el-form-item label="导入类型" label-width="70" prop='exportType'>
				<el-select v-model="apiExportSet.exportType" class="env" placeholder="请选择类型">
					<el-option label="open-api-json" value="open-api-json"/>
				</el-select>
			</el-form-item>
			<el-form-item label="所属服务" prop='service'>
				<el-select v-model="apiExportSet.service" placeholder="请选择" clearable :teleported='false'>
					<el-option v-for="service_obj in service_list.results" :label='service_obj.name' :value="service_obj.id" />
				</el-select>
			</el-form-item>
			<el-form-item label="uri前缀" label-width="70">
				<el-input v-model="apiExportSet.uri" placeholder="请输入uri前缀"></el-input>
			</el-form-item>
			<v-ace-editor v-model:value='apiExportSet.value' lang='json' theme='chrome' style="height: 400px" :options='editOption'/>
	    </el-form>
		<template #footer>
			<span class="dialog-footer">
				<el-button type="primary" @click="()=>{apiExportVisible = false}" style='margin-right:10px' >取消</el-button>
				<el-button type="primary" @click="exportApi">确定</el-button>
			</span>
	    </template>
	</el-dialog>
	<el-dialog v-model="mockVisible" :title="mockTitle" width="1200" style="max-height: 820px;" draggable>
	    <el-form :model="apiMockForm" label-position='top' :rules="mockRules" ref='mockRef' :disabled='readMockView'>
			<el-form-item label="MockApi名称" label-width="70" prop='name'>
				<el-input v-model="apiMockForm.name" placeholder="请输入MockApi名称"></el-input>
			</el-form-item>
			<el-form-item label="MockApi描述" label-width="70" prop='desc'>
				<el-input v-model="apiMockForm.desc" placeholder="请输入MockApi描述" type='textarea'></el-input>
			</el-form-item>
			<el-collapse v-model="active_request_collapse" @change="handleChange" accordion>
			      <el-collapse-item title="触发条件" name="request">
					  <el-tabs v-model="mock_active_request_tab" type="card" @tab-click="handleClick" style='background-color: white, margin: 0'>
					  	<el-tab-pane label="请求头" name="headers" lazy='true'>
					  		<MockHeader :tableData='apiMockForm.headers' :func_list='func_list' :height="250" :check_methods="check_methods"></MockHeader>
					  	</el-tab-pane>
						<el-tab-pane label="请求参数" name="params" lazy='true'>
							<MockParams :tableData='apiMockForm.params' :func_list='func_list' :height='250' :check_methods='check_methods'></MockParams>
						</el-tab-pane>
						<el-tab-pane label="请求体" name="Body">
							<el-row>
								<el-radio-group v-model="apiMockForm.body_type" style="margin-top: -10px;">
								      <el-radio :value="1" size="large">Json</el-radio>
								      <el-radio :value="2" size="large">Form-data</el-radio>
								</el-radio-group>
								<el-form-item v-if='apiMockForm.body_type === 1'  label="JSON根类型" style="margin-bottom: 0px;" label-width="120px" label-position="right">
									<el-select v-model="apiMockForm.api_json_type" style='width: 150px; margin-bottom: 10px;'>
									   <el-option v-for="value in json_root_type" :label="value" :value="value" ></el-option>
									</el-select>
								</el-form-item>
							</el-row>
							<MockJson :tableData='apiMockForm.json' :func_list='func_list' :height='250' :check_methods='check_methods' v-if='apiMockForm.body_type === 1'></MockJson>
							<MockData :tableData='apiMockForm.data' :func_list='func_list' :height='250' :check_methods='check_methods' v-if='apiMockForm.body_type === 2'></MockData>
						</el-tab-pane>
					  </el-tabs>
			      </el-collapse-item>
				  <el-collapse-item title="响应体" name="response">
					  <el-row>
						  <el-col :span="8">
							  <el-radio-group v-model="apiMockForm.response_type">
								  <el-radio :value="2" size="large">跟随 API 文档</el-radio>
								  <el-radio :value="1" size="large">Json</el-radio>	  
							  </el-radio-group>
						  </el-col>
					  </el-row>
					  <el-row>
					  	<el-tooltip content='JSON根类型' v-if='apiMockForm.response_type === 1'>
					  		<el-select v-model="apiMockForm.api_response_type" style='width: 150px; margin-bottom: 10px;'>
					  		   <el-option v-for="value in json_root_type" :label="value" :value="value" ></el-option>
					  		</el-select>
					  	</el-tooltip>
						<el-col :span="2">
							<el-tooltip content="响应状态码">
								<el-select style="float: right;"
								 v-if='apiMockForm.response_type === 1'
								  v-model="apiMockForm.status_code"
								  filterable
								  allow-create
								  default-first-option
								  :reserve-keyword="false"
								  placeholder="请选择或输入响应状态码"
								>
								  <el-option
									v-for="item in http_status"
									:key="item"
									:label="item"
									:value="item"
								  />
								</el-select>
							</el-tooltip>
						</el-col>
						<el-col :span="2">
							<el-tooltip content="响应延迟时间">
								 <el-input-number v-model="apiMockForm.timeout" :min="0" :max="5000"  v-if='apiMockForm.response_type === 1' />
							</el-tooltip>
						</el-col>
					  </el-row>
					  <MockResponse :tableData='apiMockForm.response' :func_list='func_list' :height='250' :check_method='check_methods' v-if='apiMockForm.response_type === 1'></MockResponse>
					  <el-link v-if='apiMockForm.response_type === 2'  type="success" style="margin-right: 20px;" :underline="false">系统会根据 API 文档返回参数自动生成返回内容，当 API 文档变更时，返回结果也会实时变更，每次返回必定是不同的随机数据。</el-link>
				  </el-collapse-item>
			</el-collapse>
	    </el-form>
		<template #footer>
			<span class="dialog-footer" v-if='!readMockView'>
				<el-button type="primary" @click="()=>{mockVisible = false}" style='margin-right:10px' >取消</el-button>
				<el-button type="primary" @click="saveMock">确定</el-button>
			</span>
	    </template>
	</el-dialog>
	<el-drawer v-model="CreateApiVisible" :with-header='false' direction="rtl" size="calc(100vw)" :show-close='true' destroy-on-close :title="apiTitle"  @close='()=>{this.isRunApi=false}'>
		<el-dialog v-model="responseStatusVisible" title="新增响应返回体" width="300" append-to-body='append_to_body' :show-close='show_close'>
		    <el-select
		        :disabled='disabled'
		        v-model="response_status"
		        filterable
		        allow-create
		        default-first-option
		        :reserve-keyword="false"
		        placeholder="请选择或输入响应状态码"
		      >
		        <el-option
		          v-for="item in http_status"
		          :key="item"
		          :label="item"
		          :value="item"
		        />
		      </el-select>
		    <template #footer>
		      <div class="dialog-footer">
		        <el-button @click="responseStatusVisible = false">取消</el-button>
		        <el-button @click="saveResponse">确定</el-button>
		      </div>
		    </template>
		</el-dialog>
		<el-card style="margin: 0px; min-height: 800px;">
			<el-tabs v-model="active_api_tab" type="card" @tab-click="handleClick" style='background-color: white, margin: 0'>
				<el-tab-pane :label="apiTitle" name="doc" lazy='true'>
					<div style="clear: both;" >
						<el-form :model="apiForm" style='margin:20px' :disabled='readView' class='body' :rules="saveRules" ref='saveRef'>
							<el-row :gutter="20">
								<el-col :span="12">
									<el-form-item label="接口名称" prop="name">
										<el-input v-model="apiForm.name"></el-input>
									</el-form-item>
								</el-col>
								<el-col :span="7" >
									<el-form-item label="所属模块" prop="module" label-width="80">
										<el-cascader collapse-tags v-model='apiForm.module' :options="service_module_list" :props="moduleProps" clearable  style="width: 100%;"/>
									</el-form-item>
								</el-col>
								<el-col :span='5'>
									<el-form-item label="所属服务" prop="service">
										<el-select v-model="apiForm.service" clearable>
											<el-option v-for="service in service_list.results" :label='service.name' :value="service.id" />
										</el-select>
									</el-form-item>
								</el-col>
							</el-row>
							<el-row :gutter="20">
								<el-col :span="4">
									<el-form-item label="请求方法" prop="method" >
										<el-select v-model="apiForm.method" clearable>
											<el-option v-for="http_method in methods" :label='http_method' :value="http_method" />
										</el-select>
									</el-form-item>
								</el-col>
								<el-col :span="8">
									<el-form-item label="接口地址" prop="url">
										<el-input v-model="apiForm.url" placeholder="url请以'/'开头"/>
									</el-form-item>
								</el-col>
								<el-col :span="12">
									<el-form-item label="接口状态" prop="status" label-width="80">
										<el-radio-group v-model="apiForm.status">
										   <el-radio-button v-for='(value, label) in api_status':value="value">{{ label }}</el-radio-button>
										 </el-radio-group>
									</el-form-item>
								</el-col>
							</el-row>
							<div class='api_request_info'>
								<el-tabs v-model="active_request_tab" type="card" @tab-click="handleClick" style='background-color: white, margin: 0'>
									<el-tab-pane label="请求头" name="headers" lazy='true'>
										<Header :bind_case_data='[]' :tableData='apiForm.headers' :func_list='func_list'></Header>
									</el-tab-pane>
									<el-tab-pane label="请求参数" name="params" lazy='true'>
										<Params :bind_case_data='[]' :tableData='apiForm.params' :func_list='func_list'></Params>
									</el-tab-pane>
									<el-tab-pane label="请求体" name="body">
										<el-row>
											<el-radio-group v-model="apiForm.body_type" style="margin-top: -10px;">
											      <el-radio :value="1" size="large">Json</el-radio>
											      <el-radio :value="2" size="large">Form-data</el-radio>
											</el-radio-group>
											<el-form-item label-width="120px" label="JSON根类型" v-if='apiForm.body_type === 1' style="margin-bottom: 0px;">
												<el-select v-model="apiForm.api_json_type" style='width: 150px; margin-bottom: 10px;'>
												   <el-option v-for="value in json_root_type" :label="value" :value="value" ></el-option>
												</el-select>
											</el-form-item>
										</el-row>
										<Data :bind_case_data='[]' :tableData='apiForm.data' :func_list='func_list' v-if='apiForm.body_type === 2'></Data>
										<Json :bind_case_data='[]' :tableData='apiForm.json' :func_list='func_list' v-if='apiForm.body_type === 1'></Json>
									</el-tab-pane>
									<el-tab-pane label="响应体" name="response" v-if='!isRunApi'>
										<el-tabs v-model="response_tab_active" type="card" editable @edit="addResponseTab">
										    <el-tab-pane v-for="(item, index) in apiForm.response" :key="index" :label="`Response[${item.response_status}]`" :name="index">
										       <Response :bind_case_data='[]' :tableData='item.response_data' :func_list='func_list'></Response>
										    </el-tab-pane>
										</el-tabs>
									</el-tab-pane>
									<el-tab-pane label="响应结果" name="Result" v-if='api_test_result' lazy='true'>
										<BodyEdit :bind_case_data='[]' v-model='this.api_test_result'></BodyEdit>
									</el-tab-pane>
								</el-tabs>
							</div>
						</el-form>
					</div> 
				</el-tab-pane>
				<el-tab-pane label="接口测试" name="test" lazy='true' v-if='!isAdd && !readView'>
					<div style="clear: both;" >
						<el-form :model="testApiForm" style='margin:20px' :disabled='readView' class='body' :rules="runRules" ref='runRef'>
							<el-row :gutter="20">
								<el-col :span="10">
									<el-form-item label="接口名称" prop="name">
										<el-input v-model="testApiForm.name"></el-input>
									</el-form-item>
								</el-col>
								<el-col :span="7" >
									<el-form-item label="所属模块" prop="module" label-width="80">
										<el-cascader collapse-tags v-model='testApiForm.module' :options="service_module_list" :props="moduleProps" clearable  style="width: 100%;"/>
									</el-form-item>
								</el-col>
								<el-col :span='7'>
									<el-form-item label="所属服务" prop="service">
										<el-select v-model="testApiForm.service" clearable>
											<el-option v-for="service in service_list.results" :label='service.name' :value="service.id" />
										</el-select>
									</el-form-item>
								</el-col>
							</el-row>
							<el-row :gutter="20">
								<el-col :span="6">
									<el-form-item label="请求域名" label-width="70" prop="host">
										<el-input v-model="testApiForm.host"></el-input>
										<!-- <el-select v-model="apiForm.env_id" class="env" placeholder="请选择环境" style="width: 100%;">
											<el-option
											  v-for="item in env_list.results"
											  :key="item.id"
											  :label="item.name"
											  :value="item.id"
											/>
										</el-select> -->
									</el-form-item>
								</el-col>
								<el-col :span="4">
									<el-form-item label="请求方法" prop="method">
										<el-select v-model="testApiForm.method" clearable>
											<el-option v-for="http_method in methods" :label='http_method' :value="http_method" />
										</el-select>
									</el-form-item>
								</el-col>
								<el-col :span="12">
									<el-form-item label="接口地址" prop="url">
										<el-input v-model="testApiForm.url" placeholder="url请以'/'开头"/>
									</el-form-item>
								</el-col>
								<el-col :span="2">
									<el-button type="primary" @click='testApi' v-if='(permission.has_add_permission || permission.has_edit_permission) && !isRunApi'>发送</el-button>
								</el-col>
							</el-row>
							<div class='api_request_info'>
								<el-tabs v-model="active_request_tab" type="card" @tab-click="handleClick" style='background-color: white, margin: 0'>
									<el-tab-pane label="请求头" name="headers" lazy='true'>
										<Header :bind_case_data='[]' :tableData='testApiForm.headers' :func_list='func_list'></Header>
									</el-tab-pane>
									<el-tab-pane label="请求参数" name="params" lazy='true'>
										<Params :bind_case_data='[]' :tableData='testApiForm.params' :func_list='func_list'></Params>
									</el-tab-pane>
									<el-tab-pane label="请求体" name="body">
										<el-row>
											<el-radio-group v-model="testApiForm.body_type" style="margin-top: -10px;">
											      <el-radio :value="1" size="large">Json</el-radio>
											      <el-radio :value="2" size="large">Form-data</el-radio>
											</el-radio-group>
											<el-form-item label-width="120px" label="JSON根类型" v-if='testApiForm.body_type === 1' style="margin-bottom: 0px;">
												<el-select v-model="testApiForm.api_json_type" style='width: 150px; margin-bottom: 10px;'>
												   <el-option v-for="value in json_root_type" :label="value" :value="value" ></el-option>
												</el-select>
											</el-form-item>
										</el-row>
										<Data :bind_case_data='[]' :tableData='testApiForm.data' :func_list='func_list' v-if='testApiForm.body_type === 2'></Data>
										<Json :bind_case_data='[]' :tableData='testApiForm.json' :func_list='func_list' v-if='testApiForm.body_type === 1'></Json>
									</el-tab-pane>
									<el-tab-pane label="响应体" name="response" v-if='!isRunApi'>
										<el-tabs v-model="response_tab_active" type="card" editable @edit="addResponseTab">
										    <el-tab-pane v-for="(item, index) in testApiForm.response" :key="index" :label="`Response[${item.response_status}]`" :name="index">
										       <Response :bind_case_data='[]' :tableData='item.response_data' :func_list='func_list'></Response>
										    </el-tab-pane>
										</el-tabs>
									</el-tab-pane>
									<el-tab-pane label="响应结果" name="Result" v-if='api_test_result' lazy='true'>
										<BodyEdit :bind_case_data='[]' v-model='this.api_test_result'></BodyEdit>
									</el-tab-pane>
								</el-tabs>
							</div>
						</el-form>
					</div> 
				</el-tab-pane>
				<el-tab-pane label="高级Mock" name="mock" v-if='!isAdd' lazy='true' style='margin: 20px;'>
					<div style="padding-top: 10px; padding-bottom: 10px; background-color: white;" class='btn_right'>
						<el-button v-if='permission.has_add_permission && !readView' @click="addMockApi"  type='primary' >新增</el-button>
						<el-tooltip content="快速测试"> 
							<el-icon :size="size" :color="color" style="float: right;margin-bottom: 10px; margin-right: 15px;" @click="mockTestChange" v-if="(permission.has_add_permission || permission.has_edit_permission) && !readView && api_mock_list.results.length !=0">
								<Position />
							</el-icon>
						</el-tooltip>
						<el-tooltip content="复制">
							<el-icon :size="size" :color="color" style="float: right;margin-bottom: 10px; margin-right: 15px;" @click="copy">
								<CopyDocument />
							</el-icon>
						</el-tooltip>
					    <el-link type="primary" style="float: right; margin-right: 20px;" :underline="false">示例调用地址 : {{ $api.base_url }}/api_mock/{{ apiForm.id }}{{ apiForm.url }}</el-link>
					</div>
					<el-table :max-height='500' :data="api_mock_list.results" class='table' :show-overflow-tooltip='true' :header-row-style="headerRowStyle">
							<el-table-column label="序号" width="70" type="index"/>
							<el-table-column label="Mock名称" prop="name" min-width="200" align="center"/>
							<el-table-column label="Mock描述" prop="desc" min-width="400" align="center"/>
							<el-table-column label="启用" prop="is_enable" width="80" align="center">
								<template #default="scope">
								  <el-switch v-model="scope.row.is_enable" @change='isEnableChange(scope.row)' :disabled="!permission.has_edit_permission || readView"/>
								</template>
							</el-table-column>
							<el-table-column label="创建人" prop="create_by_name"  width="150" align="center"/>
							<el-table-column label="更新人" prop="update_by_name"  width="150" align="center"/>
							<el-table-column label="创建时间" prop="create_time" sortable width="180" align="center"/>
							<el-table-column label="更新时间" prop="update_time" sortable width="180" align="center"/>
							<el-table-column align="center" :width='calcMockWidth' label="操作">
								<template #default="scope">
								  <el-tooltip content="查看MockApi">
									<el-button type="success" v-if="permission.has_read_permission" :icon="View" size="small" @click="ViewMock(scope.row)" style="width: 36px; height: 24px;"></el-button>
								  </el-tooltip>
								  <el-tooltip content="编辑MockApi">
									 <el-button type='warning' v-if="permission.has_edit_permission && !readView " :icon="EditPen" size="small" @click="editMock(scope.row)" style="width: 36px; height: 24px;"></el-button>
								  </el-tooltip>
								  <el-tooltip content="删除MockApi">
									  <el-button type="danger" v-if="permission.has_delete_permission && !readView" @click="deleteMock(scope.row.id)" size="small" :icon="Delete" style="width: 36px; height: 24px;"></el-button>
								  </el-tooltip>
								</template>
							</el-table-column>
					</el-table>
				</el-tab-pane>
				<el-tab-pane label="Mock测试" name="mock_test" lazy='true' v-if='mockTestVisible && !isAdd'>
					<div style="clear: both;" >
						<el-form :model="mockTestForm" style='margin:20px' :disabled='readView' class='body'>
							<el-row :gutter="20">
								<el-col :span="6">
									<el-form-item label="请求方法" >
										<el-select v-model="mockTestForm.method">
											<el-option v-for="http_method in methods" :label='http_method' :value="http_method" />
										</el-select>
									</el-form-item>
								</el-col>
								<el-col :span="16">
									<el-form-item label="接口地址">
										<el-input v-model="mockTestForm.url" placeholder="url请以'/'开头" disabled/>
									</el-form-item>
								</el-col>
								<el-col :span="2">
									<el-button type="primary" @click='testMockApi' v-if='(permission.has_add_permission || permission.has_edit_permission) && !isRunApi'>发送</el-button>
								</el-col>
							</el-row>
							<div class='api_request_info'>
								<el-tabs v-model="active_request_tab" type="card" @tab-click="handleClick" style='background-color: white, margin: 0'>
									<el-tab-pane label="请求头" name="headers" lazy='true'>
										<Header :bind_case_data='[]' :tableData='mockTestForm.headers' :func_list='func_list'></Header>
									</el-tab-pane>
									<el-tab-pane label="请求参数" name="params" lazy='true'>
										<Params :bind_case_data='[]' :tableData='mockTestForm.params' :func_list='func_list'></Params>
									</el-tab-pane>
									<el-tab-pane label="请求体" name="body">
										<el-row>
											<el-radio-group v-model="mockTestForm.body_type" style="margin-top: -10px;">
											      <el-radio :value="1" size="large">Json</el-radio>
											      <el-radio :value="2" size="large">Form-data</el-radio>
											</el-radio-group>
											<el-form-item label="JSON根类型" v-if='mockTestForm.body_type === 1' label-width="120px" style='margin-bottom: 0px;' >
												<el-select v-model="apiMockForm.api_json_type" style='width: 150px; margin-bottom: 10px;'>
												   <el-option v-for="value in json_root_type" :label="value" :value="value" ></el-option>
												</el-select>
											</el-form-item>
										</el-row>
										<Data :bind_case_data='[]' :tableData='mockTestForm.data' :func_list='func_list' v-if='mockTestForm.body_type === 2'></Data>
										<Json :bind_case_data='[]' :tableData='mockTestForm.json' :func_list='func_list' v-if='mockTestForm.body_type === 1'></Json>
									</el-tab-pane>
									<el-tab-pane label="响应结果" name="Result" v-if='mock_api_test_result' lazy='true'>
										<BodyEdit :bind_case_data='[]' v-model='this.mock_api_test_result'></BodyEdit>
									</el-tab-pane>
								</el-tabs>
							</div>
						</el-form>
					</div> 
				</el-tab-pane>
			</el-tabs>
		</el-card>
		<template #footer>
			<div style="flex: auto">
			  <el-button type="primary" @click="()=>{this.CreateApiVisible=false; this.isRunApi=false; this.getApis()}">返回</el-button>
			  <el-button v-if='(permission.has_add_permission || permission.has_edit_permission) && !isRunApi && !readView  && active_api_tab ==="doc"' type="primary" @click='saveApi' style='margin-right:15px' >保存</el-button>
			</div>
		</template>
	</el-drawer>
	<div class="api">
	  <el-card style='margin-bottom: 10px;overflow: visible'>
	  	<el-form  :model="apiSearch"  class='searchForm' label-width="100px">
	  			<el-row :gutter="20">
	  			  	<el-col :span="6">
	  					<el-form-item label="所属服务">
	  						<el-select v-model="apiSearch.service" placeholder="请选择所属服务" clearable :teleported='false'>
	  							<el-option v-for="service_obj in service_list.results" :label='service_obj.name' :value="service_obj.id" />
	  						</el-select>
	  					</el-form-item>
	  				</el-col>
	  				<el-col :span='6'>
	  					<el-form-item label="所属模块"  placeholder="请选择所属模块">
	  						<el-cascader :teleported='false' collapse-tags v-model='apiSearch.module_list' :options="service_module_list" :props="props" clearable style="width: 100%;"/>
	  					</el-form-item>
	  				</el-col>
	  				<el-col :span='6'>
	  					<el-form-item label='接口名称'>
	  						<el-input v-model="apiSearch.name" placeholder="请输入接口名称" clearable ></el-input>
	  					</el-form-item>
	  				</el-col>
	  				<el-col :span='6'>
	  					<el-form-item label="接口地址">
	  						<el-input v-model="apiSearch.url" placeholder="请输入接口地址" clearable ></el-input>
	  					</el-form-item>
	  				</el-col>
	  				<el-col :span='6'>
	  					<el-form-item label="请求方法" aria-disabled="true" >
	  						<el-select v-model="apiSearch.method" clearable  placeholder="请选择请求方法" :teleported='false'>
	  							<el-option v-for="http_method in methods" :label='method' :value="http_method" />
	  						</el-select>
	  					</el-form-item>
	  				</el-col>
	  				<el-col :span='6'>
	  					<el-form-item label="是否关联用例">
	  						<el-select v-model="apiSearch.is_autoed" placeholder="请选择" clearable :teleported='false'>
	  							<el-option label='是' :value="true" />
	  							<el-option label='否' :value="false" />
	  						</el-select>
	  					</el-form-item>
	  				</el-col>
					<el-col :span='6'>
						<el-form-item label="接口状态">
							<el-select v-model="apiSearch.status" placeholder="请选择接口状态" clearable filterable :teleported='false'>
								<el-option v-for="(label, value) in api_status" :label='value' :value="label" />
							</el-select>
						</el-form-item>
					</el-col>
	  				<el-col :span='6'>
	  					<el-form-item label="创建人">
	  						<el-select v-model="apiSearch.create_by" placeholder="请选择创建人" clearable filterable  :teleported='false'>
	  							<el-option v-for="user_obj in user_list" :label='user_obj.username' :value="user_obj.id" />
	  						</el-select>
	  					</el-form-item>
	  				</el-col>
	  				<el-col :span='6'>
	  					<el-form-item label="更新人">
	  						<el-select v-model="apiSearch.update_by" placeholder="请选择更新人" clearable filterable :teleported='false'>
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
	  <el-card style='margin-bottom: 10px; '>
	  	<div style="background-color: white; padding-bottom: 10px;">
	  			   <div style="padding-top: 10px; padding-right: 25px; padding-bottom: 10px; background-color: white;display: flex; justify-content: flex-end" class='btn_right'>
	  			   	<el-button v-if='permission.has_add_permission' @click="addApi"  type='primary'>新增</el-button>
	  			   	<el-button v-if='permission.has_add_permission' @click="apiExportVisible = true"  type='primary'>导入</el-button>
	  			   </div>
	  			   <el-table :max-height='550' :data="api_list.results" class='table' :show-overflow-tooltip='true' :header-row-style="headerRowStyle">
	  			   		<el-table-column label="序号" width="70" type="index"/>
	  			   		<el-table-column label="接口名称" prop="name" min-width="200" align="center"/>
						<el-table-column label="接口状态" prop="status_name" width="100" align="center">
							<template #default="scope">
							  <el-tag v-if='scope.row.status ===1' color='#67C23A'   effect='dark' >{{ scope.row.status_name }}</el-tag>
							  <el-tag v-if='scope.row.status ===2' color="#409EFF"   effect='dark'>{{ scope.row.status_name }}</el-tag>
							  <el-tag v-if='scope.row.status ===3' color="#909399"   effect='dark'>{{ scope.row.status_name }}</el-tag>
							  <el-tag v-if='scope.row.status ===4' color="#409EFF"  effect='dark'>{{ scope.row.status_name }}</el-tag>
							  <el-tag v-if='scope.row.status ===5' color="#409EFF"  effect='dark'>{{ scope.row.status_name }}</el-tag>
							  <el-tag v-if='scope.row.status ===6' color="#E6A23C"  effect='dark'>{{ scope.row.status_name }}</el-tag>
							  <el-tag v-if='scope.row.status ===7' color="#67C23A"  effect='dark'>{{ scope.row.status_name }}</el-tag>
							  <el-tag v-if='scope.row.status ===8' color="#F93E3E"  effect='dark'>{{ scope.row.status_name }}</el-tag>
							  <el-tag v-if='scope.row.status ===9' color="#E6A23C"  effect='dark'>{{ scope.row.status_name }}</el-tag>
							  <el-tag v-if='scope.row.status ===10' color="#909399"  effect='dark'>{{ scope.row.status_name }}</el-tag>
							</template>
						</el-table-column>
	  			   		<el-table-column label="请求方法" prop="method" width="100" align="center">
							<template #default="scope">
							  <el-tag v-if='scope.row.method ==="GET"' color='#409EFF'   effect='dark' >GET</el-tag>
							  <el-tag v-if='scope.row.method ==="POST"' color="#49CC90"   effect='dark'>POST</el-tag>
							  <el-tag v-if='scope.row.method ==="DELETE"' color="#F93E3E"   effect='dark'>DELETE</el-tag>
							  <el-tag v-if='scope.row.method ==="PUT"' color="#FCA130"  effect='dark'>PUT</el-tag>
							  <el-tag v-if='scope.row.method ==="PATCH"' color="#50E3C2"  effect='dark'>PATCH</el-tag>
							  <el-tag v-if='scope.row.method ==="HEAD"' color="#9012FE"  effect='dark'>HEAD</el-tag>
							  <el-tag v-if='scope.row.method ==="OPTIONS"' color="#2B6CB0"  effect='dark'>OPTIONS</el-tag>
							</template>
						</el-table-column>
	  			   		<el-table-column label="接口地址" prop="url" min-width="200" align="center">
	  			   			<template #default="scope">
	  			   			  <el-link type="primary">
								  <el-icon :size="size" :color="color"  style="margin-right: 8px;" @click="copyUrl(scope.row.url)">
								  	<CopyDocument />
								  </el-icon>
							  {{ scope.row.url}}</el-link>
	  			   			</template>
	  			   		</el-table-column>
	  			   		<el-table-column label="关联用例个数" prop="case_num" width="110" align="center" >
	  			   			<template #default="scope">
	  			   				 <el-tooltip  placement="bottom" effect='light'>
	  			   					 <template #content>
	  			   						 <el-row v-for='(case_obj, index) in scope.row.case_info'>
	  			   							<el-link type="primary" @click='jumpCase(case_obj.id)'>{{ index + 1 }}. &nbsp;  {{ case_obj.name }}</el-link>
	  			   						 </el-row>
	  			   					 </template>
	  			   				    <span style="color: #409eff;">{{ scope.row.case_info.length }}</span>
	  			   				  </el-tooltip>
	  			   			</template>
	  			   		</el-table-column>
	  			   		<!-- <el-table-column label="所属服务" prop="service_name" min-width="100" align="center"/>
	  			   		<el-table-column label="模块名称" prop="module_name" min-width="100" align="center"/> -->
	  			   		<!-- <el-table-column label="平台名称" prop="plant_name" min-width="100" align="center"/> -->
	  			   		<el-table-column label="创建人" prop="create_by_name"  width="100" align="center"/>
	  			   		<el-table-column label="更新人" prop="update_by_name"  width="100" align="center"/>
	  			   		<el-table-column label="创建时间" prop="create_time" sortable width="170" align="center"/>
	  			   		<el-table-column label="更新时间" prop="update_time" sortable width="170" align="center"/>
	  			   		<el-table-column align="center" :width='calcMinWidth' label="操作" >
	  			   			<template #default="scope">
	  			   			  <el-tooltip content="查看接口文档">
	  			   				<el-button type='success' v-if="permission.has_read_permission && !isCanChoose" :icon="View" size="small" @click="ViewApi(scope.row)" style="width: 36px; height: 24px;"></el-button>
	  			   			  </el-tooltip>
	  			   			  <el-tooltip content="编辑接口文档">
	  			   				 <el-button type='warning' v-if="permission.has_edit_permission && !isCanChoose" :icon="EditPen" size="small" @click="editApi(scope.row)" style="width: 36px; height: 24px;"></el-button>
	  			   			  </el-tooltip>
	  			   			  <el-tooltip content="删除接口文档">
	  			   				  <el-button type="danger" v-if="permission.has_delete_permission && !isCanChoose" @click="deleteApi(scope.row.id)" size="small" :icon="Delete" style="width: 36px; height: 24px;"></el-button>
	  			   			  </el-tooltip>
	  			   			  <el-tooltip content="选择接口" append-to=".table">
	  			   				  <el-button type='primary' v-if="isCanChoose === true" size="small" @click="chooseApiId(scope.row)" style="width: 36px; height: 24px;" :icon='Pointer'></el-button>
	  			   			  </el-tooltip>
	  			   			</template>
	  			   		</el-table-column>
	  			   </el-table>
	  			   <div style="margin: 10px;display: flex; justify-content: flex-end">
	  			   	<el-pagination
					  :teleported='false'
	  			   	  v-model:current-page="page_size_params.page"
	  			   	  v-model:page-size="page_size_params.size"
	  			   	  :page-sizes="[10, 20, 30, 50]"
	  			   	  :hide-on-single-page="false"
	  			   	  layout="total, sizes, prev, pager, next, jumper"
	  			   	  :total="api_list.count"
	  			   	  @size-change="handleSizeChange"
	  			   	  @current-change="handleCurrentChange"
	  			   	/>
	  			   </div>
	  	</div>	  
	  </el-card>
	 
	   
	  
	</div>
</template>

<script>
import api from '../api/index.js'
import {VAceEditor} from 'vue3-ace-editor';
import { VxeUI } from 'vxe-pc-ui';
import 'ace-builds/src-noconflict/snippets/json';
import 'ace-builds/src-noconflict/mode-json';
import 'ace-builds/src-noconflict/snippets/python';
import 'ace-builds/src-noconflict/mode-python';
import 'ace-builds/src-noconflict/theme-chrome';
import 'ace-builds/src-noconflict/theme-monokai';
import 'ace-builds/src-noconflict/ext-language_tools';
import ace from 'ace-builds';
import {mapState, mapActions, mapGetters} from 'vuex'
import { ElMessage, ElMessageBox } from 'element-plus'
import { View, Delete, Edit, Plus, EditPen, UploadFilled, Pointer, Position} from '@element-plus/icons-vue'
import Params from './Params.vue'
import MockParams from './MockParams.vue'
import Header from './Header.vue'
import MockHeader from './MockHeader.vue'
import Json from './Json.vue'
import MockJson from './MockJson.vue'
import Response from './Response.vue'
import MockResponse from './MockResponse.vue'
import MockData from './MockData.vue'
import Data from './Data.vue'
import BodyEdit from './BodyEdit.vue'


export default{
	computed:{
		...mapState(['pathPermission', 'projectInfo']),
		chooseApiVisible: {
			get(){
				return this.chooseApiVisible
			},
			set(value){
				this.$emit('update:chooseApiVisible', value)
			}
		},
		editOption(){
			return {
				enablesBasicAutocompletion: true,
				enableSnippets: true,
				enableLiveAutocompletion: true,
				tabSize: 4,
				fontSize: 18,
				useworker: true,
				ShowPrintMargin: false,
				enableMultiselect: true,
				showFoldwidgets: true,
				fadeFoldwidgets: true,
				wrap:true,
			}
		},
		calcMinWidth() {
		  let visibleButtons = 0;
		  if (this.permission.has_read_permission && !this.isCanChoose) visibleButtons += 1;
		  if (this.permission.has_edit_permission && !this.isCanChoose) visibleButtons += 1;
		  if (this.permission.has_delete_permission && !this.isCanChoose) visibleButtons += 1;
		  if (this.isCanChoose) visibleButtons += 1.5;
		  return Math.max(10, visibleButtons * 75);
		},
		calcMockWidth() {
		  let visibleButtons = 0;
		  if (this.permission.has_read_permission && !this.isCanChoose) visibleButtons += 1;
		  if (this.permission.has_edit_permission && !this.readView) visibleButtons += 1;
		  if (this.permission.has_delete_permission && !this.readView) visibleButtons += 1;
		  return Math.max(10, visibleButtons * 65);
		}
	},
	emits: ['update:chooseApiVisible', 'setApiData'],
	props: {
		'isCanChoose': {
			type: Boolean,
			default: false,
		},
		'apiId':{
			type: Infinity,
		}
	},
	data() {
		return{
			api_status: {
				"已发布": 1,
				"设计中": 2,
				"待确定": 3,
				"开发": 4,
				"对接": 5,
				"测试": 6,
				"完成": 7,
				"异常": 8,
				"维护": 9,
				"废弃": 10,
			},
			env_id: '',
			env_list: '',
			api_test_result: '',
			mock_api_test_result: '',
			func_list: [],
			active_request_collapse: 'request',
			mock_active_request_tab: 'Body',
			json_root_type: ['object', 'array'],
			active_request_tab: 'body',
			active_api_tab: 'doc',
			readView: false,
			readMockView: false,
			isRunApi: false,
			responseStatusVisible: false,
			CreateApiVisible: false,
			mockTestVisible: false,
			apiTitle: '新增接口文档',
			exportRules: {
				exportType: [{
					required: true,
					message: '请选择导入类型',
					trigger: 'change',
				}],
				service: [{
					required: true,
					message: '请选择所属服务',
					trigger: 'change',
				}],
				value: [{
					required: true,
					message: '导入json数据不能为空',
					trigger: 'blur',
				}],
			},
			apiExportSet:{
				service: '',
				exportType: 'open-api-json',
				uri: '',
				value: '',
				module: ''
			},
			runRules: {
				service: [{
					required: true,
					message: '请选择所属服务',
					trigger: 'change',
				}],
				method: [{
					required: true,
					message: '请选择请求方法',
					trigger: 'change',
				}],
				url: [{
					required: true,
					message: '请求地址不能为空',
					trigger: 'blur',
				}],
			},
			saveRules: {
				name: [{
					required: true,
					message: '接口名称不能为空',
					trigger: 'blur',
				}],
				module: [{
					required: true,
					message: '请选择所属模块',
					trigger: 'change',
				}],
				service: [{
					required: true,
					message: '请选择所属服务',
					trigger: 'change',
				}],
				method: [{
					required: true,
					message: '请选择请求方法',
					trigger: 'change',
				}],
				url: [{
					required: true,
					message: '请求地址不能为空',
					trigger: 'blur',
				}],
			},
			moduleProps:{
				emitPath: false,
				value: 'id',
				label: 'name',
				checkStrictly: true,
			},
			apiExportVisible: false,
			mockVisible: false,
			props: {
				multiple: true,
				emitPath: false,
				value: 'id',
				label: 'name',
			},
			methods: [
				'GET',
				'POST',
				'PUT',
				'DELETE',
				'HEAD',
				'OPTIONS',
				'PATCH'
			],
			response_status: '',
			tmpApiForm: {},
			apiForm:{
				id: '',
				module: '',
				status: 1,
				name: '',
				url: '',
				method: '',
				service: '',
				host: '',
				headers: [],
				api_json_type: 'object',
				api_response_type: 'object',
				json: [],
				json_tree: [],
				data: [],
				body_type: 1,
				params: [],
				response: [{
					'response_status': 200,
					'response_data': [],
				},]
			},
			testApiForm:{
				id: '',
				module: '',
				name: '',
				url: '',
				method: '',
				service: '',
				host: '',
				headers: [],
				api_json_type: 'object',
				api_response_type: 'object',
				json: [],
				json_tree: [],
				data: [],
				body_type: 1,
				params: [],
				response: [{
					'response_status': 200,
					'response_data': [],
				},]
			},
			mockTestForm:{
				url: '',
				method: '',
				headers: [],
				api_json_type: 'object',
				body_type: 1,
				json: [],
				json_tree: [],
				data: [],
				params: [],
			},
			tmpApiMockForm: {},
			apiMockForm:{
				id: '',
				name: '',
				headers: [],
				api_json_type: 'object',
				status_code: 200,
				timeout: 0,
				body_type: 1,
				response_type: 2,
				body_type_name: '',
				response_type_name: '',
				json: [],
				json_tree: [],
				data: [],
				body: '',
				params: [],
				response:[],
				api_response_type: 'object',
			},
			mockRules: {
				name: [{
					required: true,
					message: 'Mock API 名称不能为空',
					trigger: 'blur',
				}],
				desc: [{
					required: true,
					message: 'Mock API 描述不能为空',
					trigger: 'blur',
				}],
			},
			http_status: [200, 403, 404, 410, 422, 500, 502, 503, 504],
			permission: {},
			apiSearch:{
				name: '',
				service: '',
				status: '',
				method: '',
				url: '',
				project: '',
				module_list: [],
				create_by: [],
				update_by: [],
				is_autoed: '',
			},
			user_list: [],
			page_size_params: {
				page: 1,
				size: 10,
			},
			count: 1,
			title: '新增模块',
			mockTitle: '',
			isAdd: true,
			isMockAdd: true,
			editDialogVisible: false,
			api_list: [],
			api_mock_list: [],
			service_list: [],
			ViewVisible: false,
			plant_module_list: [],
			service_module_list: [],
			moduleSave:{
				project: '',
				name: '',
				plant: '',
				module: '',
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
			UploadFilled,
			Pointer,
			Position,
		}
	},
	components: {
		VAceEditor,
		Json,
		MockJson,
		Header,
		MockHeader,
		Response,
		MockResponse,
		Params,
		MockParams,
		BodyEdit,
		MockData,
		Data
	},
	methods:{
		copy() {
		      if (VxeUI.clipboard.copy(this.$api.base_url + '/api_mock/' + this.apiForm.id + this.apiForm.url)) {
		        ElMessage({type: 'success', message: '复制成功'})
		      }
		},
		copyUrl(data) {
		      if (VxeUI.clipboard.copy(data)) {
		        ElMessage({type: 'success', message: '复制成功'})
		      }
		},
		jumpCase(case_id){
			this.$router.push({path: '/test/caseEdit', query: {id: case_id}})
		},
		...mapActions(['getRolePermission']),
		handleCurrentChange(){
			this.getApis()
		},
		mockTestChange(){
			if(!this.mockTestVisible){
				this.active_api_tab = 'mock_test'
				this.mockTestForm.method = this.apiForm.method
				this.mockTestForm.url = this.$api.base_url + '/api_mock/' + this.apiForm.id + this.apiForm.url
			}else{
				this.active_api_tab = 'mock'
			}
			this.mockTestVisible = !this.mockTestVisible
		},
		async isEnableChange(data){
			const response = await this.$api.updateMock(data.id, data)
			if (response.status === 200){
				this.mockVisible = false
				this.getMocks()
				ElMessage({message: "保存成功", type: 'success'})
			}
		},
		remove_vxe_table_info(){
			this.testApiForm.json_tree = JSON.parse(JSON.stringify(this.testApiForm.json))
			for (let index = this.testApiForm.json.length - 1; index >= 0; index--) {
			  if(this.testApiForm.json_tree[index].parentId !== null){
				  this.testApiForm.json_tree.splice(index, 1)
			  }
			}
			this.delExtraInfo(this.testApiForm.json_tree)
		},
		remove_vxe_table_mock_test_info(){
			this.mockTestForm.json_tree = JSON.parse(JSON.stringify(this.mockTestForm.json))
			for (let index = this.mockTestForm.json.length - 1; index >= 0; index--) {
			  if(this.mockTestForm.json_tree[index].parentId !== null){
				  this.mockTestForm.json_tree.splice(index, 1)
			  }
			}
			this.delExtraInfo(this.mockTestForm.json_tree)
		},
		remove_vxe_table_mock_info(){
			this.apiMockForm.json_tree = JSON.parse(JSON.stringify(this.apiMockForm.json))
			this.apiMockForm.response_tree = JSON.parse(JSON.stringify(this.apiMockForm.response))
			for (let index = this.apiMockForm.json.length - 1; index >= 0; index--) {
			  if(this.apiMockForm.json_tree[index].parentId !== null){
				  this.apiMockForm.json_tree.splice(index, 1)
			  }
			}
			this.delExtraInfo(this.apiMockForm.json_tree)
			for (let index = this.apiMockForm.response.length - 1; index >= 0; index--) {
			  if(this.apiMockForm.response_tree[index].parentId !== null){
				  this.apiMockForm.response_tree.splice(index, 1)
			  }
			}
			this.delExtraInfo(this.apiMockForm.response_tree)
		},
		delExtraInfo(data){
		  for (let index = 0; index < data.length; index++) {
			delete data[index]._X_ROW_CHILD
			delete data[index]._X_ROW_KEY
			if (data[index].hasOwnProperty('children')) {
			  this.delExtraInfo(data[index].children);
			}else{
			  delete data[index].children
			}
		  }
		},
		saveResponse(){
			this.apiForm.response.push({
				'response_status': this.response_status,
				'response_data': [],
			},)
			this.responseStatusVisible = false
		},
		async createApi(){
			if(this.apiForm.module < 0){
				ElMessage({message: "所属模块不能选择根节点", type: 'error'})
				return 
			}
			const response = await this.$api.createApi(this.apiForm)
			if (response.status === 201){
				this.CreateApiVisible = false
				this.getApis()
				ElMessage({message: "保存成功", type: 'success'})
			}
			// this.$refs['runRef'].validate(async (valid, fields)=>{
			// 	if(valid){
			// 		const response = await this.$api.createApi(this.apiForm)
			// 		if (response.status === 201){
			// 			this.CreateApiVisible = false
			// 			this.getApis()
			// 			ElMessage({message: "保存成功", type: 'success'})
			// 		}
			// 	}
			// })
		},
		async createMock(){
			this.$refs['mockRef'].validate(async (valid, fields)=>{
				if(valid){
					this.apiMockForm.api =  this.apiForm.id
					const response = await this.$api.createMock(this.apiMockForm)
					if (response.status === 201){
						this.mockVisible = false
						this.getMocks()
						ElMessage({message: "保存成功", type: 'success'})
					}
				}
			})
		},
		async updateApi(){
			if(this.apiForm.module < 0){
				ElMessage({message: "所属模块不能选择根节点", type: 'error'})
				return 
			}
			const response = await this.$api.updateApi(this.apiForm.id, this.apiForm)
			if (response.status === 200){
				this.CreateApiVisible = false
				this.getApis()
				ElMessage({message: "保存成功", type: 'success'})
			}
			// this.$refs['runRef'].validate(async (valid, fields)=>{
			// 	if(valid){
			// 		const response = await this.$api.updateApi(this.apiForm.id, this.apiForm)
			// 		if (response.status === 200){
			// 			this.CreateApiVisible = false
			// 			this.getApis()
			// 			ElMessage({message: "保存成功", type: 'success'})
			// 		}
			// 	}
			// })
		},
		async updateMock(){
			this.$refs['mockRef'].validate(async (valid, fields)=>{
				if(valid){
					const response = await this.$api.updateMock(this.apiMockForm.id, this.apiMockForm)
					if (response.status === 200){
						this.mockVisible = false
						this.getMocks()
						ElMessage({message: "保存成功", type: 'success'})
					}
				}
			})
		},
		testApi(){
			this.$refs['runRef'].validate(async (valid, fields)=>{
				if(valid){
					if (!this.testApiForm.host){
						ElMessage({message: "请输入请求域名", type: 'warning'})
					}else{
						this.remove_vxe_table_info()
						const response = await this.$api.api_run(this.testApiForm)
						if(response.status === 200){
							this.api_test_result = response.data.result
							ElMessage({message: "执行完成", type: 'success'})
						}	
					}
				}
			})
		},
		async testMockApi(){
			this.remove_vxe_table_mock_test_info()
			const response = await this.$api.mock_api_run(this.mockTestForm)
			if(response.status === 200){
				this.mock_api_test_result = response.data.result
				ElMessage({message: "执行完成", type: 'success'})
			}	
		},
		async saveApi(){
			this.$refs['saveRef'].validate(async (valid, fields)=>{
				if(valid){
					for (const index in this.apiForm.json){
						delete this.apiForm.json[index].children
						delete this.apiForm.json[index]._X_ROW_CHILD
						delete this.apiForm.json[index]._X_ROW_KEY
					}
					for (const index in this.apiForm.data){
						delete this.apiForm.data[index].children
						delete this.apiForm.data[index]._X_ROW_CHILD
						delete this.apiForm.data[index]._X_ROW_KEY
					}
					for (const index in this.apiForm.headers){
						delete this.apiForm.headers[index].children
						delete this.apiForm.headers[index]._X_ROW_CHILD
						delete this.apiForm.headers[index]._X_ROW_KEY
					}
					for (const index in this.apiForm.params){
						delete this.apiForm.params[index].children
						delete this.apiForm.params[index]._X_ROW_CHILD
						delete this.apiForm.params[index]._X_ROW_KEY
					}
					for (const key in this.apiForm.response) {
						for (const index in this.apiForm.response[key].response_data){
							delete this.apiForm.response[key].response_data[index].children
							delete this.apiForm.response[key].response_data[index]._X_ROW_CHILD
							delete this.apiForm.response[key].response_data[index]._X_ROW_KEY
						}
					}
					if(this.apiForm.id){
						this.updateApi()
					}else{
						this.createApi()
					}
				}
			})
		},
		saveMock(){
			this.remove_vxe_table_mock_info()
			for (const index in this.apiMockForm.json){
				delete this.apiMockForm.json[index].children
				delete this.apiMockForm.json[index]._X_ROW_CHILD
				delete this.apiMockForm.json[index]._X_ROW_KEY
			}
			for (const index in this.apiMockForm.data){
				delete this.apiMockForm.data[index].children
				delete this.apiMockForm.data[index]._X_ROW_CHILD
				delete this.apiMockForm.data[index]._X_ROW_KEY
			}
			for (const index in this.apiMockForm.headers){
				delete this.apiMockForm.headers[index].children
				delete this.apiMockForm.headers[index]._X_ROW_CHILD
				delete this.apiMockForm.headers[index]._X_ROW_KEY
			}
			for (const index in this.apiMockForm.params){
				delete this.apiMockForm.params[index].children
				delete this.apiMockForm.params[index]._X_ROW_CHILD
				delete this.apiMockForm.params[index]._X_ROW_KEY
			}
			for (const key in this.apiMockForm.response) {
				for (const index in this.apiMockForm.response[key].response_data){
					delete this.apiMockForm.response[key].response_data[index].children
					delete this.apiMockForm.response[key].response_data[index]._X_ROW_CHILD
					delete this.apiMockForm.response[key].response_data[index]._X_ROW_KEY
				}
			}
			if(this.apiMockForm.id){
				this.updateMock()
			}else{
				this.createMock()
			}
		},
		headerRowStyle() {
		    return {
		      'font-weight': 'bold',
		      'color': '#606266',
		      'background-color': '#f5f7fa' // 可选背景色
		    }
		},
		handleSizeChange(){
			this.getApis()
		},
		exportApi(){
			this.import_api()
		},
		search(){
			this.getApis()
		},
		reset(){
			for(let key in this.apiSearch){
				if(key === 'module_list'){
					this.apiSearch[key] = []
				}else{
					this.apiSearch[key] = ''
				}
			}
		},
		addResponseTab(index, action){
			if (action==='remove'){
				this.apiForm.response.splice(index, 1)
			}else{
				this.responseStatusVisible = true
				
			}
		},
		chooseApiId(apiData){
			this.$emit('update:chooseApiVisible', false)
			this.$emit('setApiData', apiData)
		},
		editApi(row_data){
			this.apiTitle = '编辑接口文档'
			this.isAdd = false
			this.readView = false
			this.apiForm = {...row_data}
			this.testApiForm = {...row_data}
			this.CreateApiVisible = true
			this.getMocks()
		},
		editMock(row_data){
			this.mockTitle = '编辑MockApi'
			this.isMockAdd = false
			this.readMockView = false
			this.apiMockForm = {...row_data}
			this.mockVisible = true
		},
		runApi(row_data){
			this.apiTitle = '接口测试'
			this.isRunApi = true
			this.readView = false
			this.apiForm = {...row_data}
			this.getEnvs()
			this.CreateApiVisible = true
		},
		ViewApi(row_data){
			this.apiTitle = '查看接口文档'
			this.isAdd = false
			this.readView = true
			this.apiForm = {...row_data}
			this.CreateApiVisible = true
			this.getMocks()
		},
		ViewMock(row_data){
			this.mockTitle = '查看MockApi'
			this.isMockAdd = false
			this.readMockView = true
			this.apiMockForm = {...row_data}
			this.mockVisible = true
		},
		addApi(){
			// this.$router.push({name: 'apiCreate'})
			this.apiTitle = '新增接口文档'
			this.active_api_tab = 'doc'
			this.isAdd = true
			this.readView = false
			this.CreateApiVisible = true
			this.apiForm = {...this.tmpApiForm}
			this.$refs.runRef.resetFields();
		},
		addMockApi(){
			// this.$router.push({name: 'apiCreate'})
			this.mockTitle = '新增MockApi'
			this.isMockAdd = true
			this.readView = false
			this.mockVisible = true
			this.apiMockForm = {...this.tmpApiMockForm}
			this.$refs.runRef.resetFields();
		},
		async import_api(){
			this.$refs['exportRef'].validate(async (valid, fields)=>{
				if(valid){
					this.apiExportSet.project = this.projectInfo.id
					const response = await this.$api.import_api(this.apiExportSet)
					if(response.status === 200){
						this.getApis()
						this.apiExportVisible = false
						ElMessage({
						  type: 'success',
						  message: '导入成功',
						})
					}
				}
			})
		},
		async deleteApi(id){
			ElMessageBox.confirm(
			    '确定删除?',
			    '提示',
			    {
			      confirmButtonText: '确认',
			      cancelButtonText: '取消',
			      type: 'warning',
			    }
			  ).then(async() => {
				  const response = await this.$api.deleteApi(id)
				  if (response.status === 204){
					  this.getApis()
					  ElMessage({
					    type: 'success',
					    message: '删除成功',
					  })
				  }
				  
			    }).catch(() => {})
		},
		async deleteMock(id){
			ElMessageBox.confirm(
			    '确定删除?',
			    '提示',
			    {
			      confirmButtonText: '确认',
			      cancelButtonText: '取消',
			      type: 'warning',
			    }
			  ).then(async() => {
				  const response = await this.$api.deleteMock(id)
				  if (response.status === 204){
					  this.getMocks()
					  ElMessage({
					    type: 'success',
					    message: '删除成功',
					  })
				  }
				  
			    }).catch(() => {})
		},
		async getServices(){
			const response = await this.$api.getServices({project: this.projectInfo.id})
			if (response.status === 200){
				this.service_list = {...response.data}
			}
		},
		async getPlantModule(){
			const response = await this.$api.getAllPlantModule({project: this.projectInfo.id})
			if (response.status === 200){
				this.plant_module_list = response.data.results
			}
		},
		async getServiceModule(){
			const response = await this.$api.getAllServiceModule({project: this.projectInfo.id})
			if (response.status === 200){
				this.service_module_list = response.data.results
			}
		},
		async getApis(){
			this.apiSearch.project = this.projectInfo.id
			const data = Object.assign(this.apiSearch, this.page_size_params)
			this.apiSearch.module = this.apiSearch.module_list.join(',')
			const response = await this.$api.getApis(data)
			if (response.status === 200){
				this.api_list = {...response.data}
			}
		},
		async getApi(id){
			const response = await this.$api.getApi(id)
			if (response.status === 200){
				return {...response.data.result}
			}
		},
	   async handleAutoView() {
			if (this.$route.query.autoView === 'true') {
				// 确保DOM已更新
				
				// 等待异步获取数据
				const row = await this.getApi(this.$route.query.apiId)
				
				// 调用查看方法
				this.ViewApi(row)
				
				// 清除查询参数
				this.$router.replace({
					path: this.$route.path,
					query: {}
				})
			}
		},
		async getMocks(){
			const response = await this.$api.getMocks({api: this.apiForm.id})
			if (response.status === 200){
				this.api_mock_list = {...response.data}
			}
		},
		async getEnvs(){
			const response = await this.$api.getEnvs({project: this.projectInfo.id})
			if (response.status === 200){
				this.env_list = {...response.data}
			}
		},
		async getCheck(){
			const response = await this.$api.getCheck()
			if (response.status === 200){
				this.check_methods = response.data.results
			}
		},
		async getfuncs(){
			const response = await this.$api.getFuncs({project: this.projectInfo.id})
			if (response.status === 200){
				this.func_list = [...response.data.results]
			}
		}
	},
	created() {
		this.getApis()
		this.user_list =  JSON.parse(localStorage.getItem('user_list'))
		this.tmpApiForm = {...this.apiForm}
		this.tmpApiMockForm = {...this.apiMockForm}
		this.getCheck()
		this.getfuncs()
		if (!this.isCanChoose){
			this.getRolePermission(this.pathPermission[this.$route.path]).then(res =>{
				this.permission = {...res.result}
			})
		}
		this.getServiceModule()
		this.getServices()
		this.getEnvs()
		this.handleAutoView()
	}
}
</script>

<style scoped>
	.api{
		width: 100%;
		display: flex;
		flex-direction: column;
		overflow: auto;
	}
	/* .form_label {
		border-bottom-right-radius: 0;
		border-right: 0;
		border-top-right-radius: 0;
		align-items: center;
		background-color: var(--el-fill-color-light);
		border-radius: var(--el-input-border-radius);
		color: var(--el-color-info);
		display: inline-flex;
		justify-content: center;
		min-height: 100%;
		padding: 0 20px;
		position: relative;
		white-space: nowrap;
		border: 1;
		box-shadow: 1px 0 0 0 var(--el-input-border-color) inset,0 1px 0 0 var(--el-input-border-color) inset,0 -1px 0 0 var(--el-input-border-color) inset;
	} */
	.api .searchForm{
		/* width: 100%;
		flex: 1; */
		background-color: white;
		padding: 15px 15px 0 15px;
		
	}
	.api .el-form--inline .el-form-item{
		margin-bottom: 15px;
	}
	.api .table{
		background-color: white;
		flex: 1;
		margin-right: 20px;
			margin-left: 20px;
	}
	.form .el-select{
		width: 300px;
	}
	.el-button{
		width: 70px;
	}
	.el-tag{
		border: none
	}
	.el-icon{
		margin-left: 10px;
	}
	::v-deep .el-card__body{
			padding: 0px;
	}
	
</style>
